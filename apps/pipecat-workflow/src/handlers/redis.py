import asyncio
import json
import os
from typing import Any, Dict, List, Optional

import redis.asyncio as redis
from dotenv import load_dotenv
from loguru import logger

load_dotenv(override=True)


class RedisManager:
    """Singleton Redis connection manager for efficient connection pooling"""

    _instance = None
    _initialized = False

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(RedisManager, cls).__new__(cls)
        return cls._instance

    def __init__(self):
        if not self._initialized:
            self.connection_pool = None
            self.redis_client = None
            self._initialized = True

    async def initialize(self):
        """Initialize Redis connection pool"""
        if self.connection_pool:
            return  # Already initialized

        try:
            # Redis configuration from environment
            db = int(os.getenv("REDIS_DB", 0))
            # MY_NEW_BRAND: Former branded container default replaced with the local Compose service name; set REDIS_HOST to override.
            host = os.getenv("REDIS_HOST", "redis-db")
            port = int(os.getenv("REDIS_PORT", 6379))
            password = os.getenv("REDIS_PASSWORD", None)
            username = os.getenv("REDIS_USERNAME", None)

            # Create connection pool for efficient connection reuse
            pool_kwargs = dict(
                host=host,
                port=port,
                db=db,
                password=password,
                username=username,
                decode_responses=True,
                max_connections=20,  # Adjust based on expected concurrent calls
                retry_on_timeout=True,
                socket_keepalive=True,
                socket_keepalive_options={},
            )

            # The server requires TLS. redis-py enables it via SSLConnection,
            # not a `tls=` kwarg (which AbstractConnection rejects).
            if os.getenv("REDIS_TLS", "false").lower() == "true":
                pool_kwargs["connection_class"] = redis.SSLConnection

            self.connection_pool = redis.ConnectionPool(**pool_kwargs)

            # Create Redis client using the connection pool
            self.redis_client = redis.Redis(connection_pool=self.connection_pool)

            # Test connection
            await self.redis_client.ping()
            logger.debug("Redis connection pool initialized successfully")

        except Exception as e:
            logger.error(f"Failed to initialize Redis connection pool: {e}")
            raise

    async def close(self):
        """Close Redis connection pool"""
        try:
            if self.redis_client:
                await self.redis_client.close()

            if self.connection_pool:
                await self.connection_pool.disconnect()

            logger.debug("Redis connection pool closed")

        except Exception as e:
            logger.error(f"Error closing Redis connection pool: {e}")

    def get_client(self):
        """Get Redis client from pool"""
        if not self.redis_client:
            raise RuntimeError(
                "Redis manager not initialized. Call initialize() first."
            )
        return self.redis_client


class RedisDB:
    """Manages conversation storage and retrieval using Redis with connection pooling"""

    def __init__(self, call_id: str, redis_manager: RedisManager):
        self.call_id = call_id
        self.redis_manager = redis_manager

        # Redis keys for this call
        self.call_key = f"app:{call_id}"
        self.conversation_key = f"conversation:{call_id}"

        # Get Redis client from connection pool
        self.redis = self.redis_manager.get_client()

        logger.debug(f"RedisDB initialized for call {call_id}")

    async def get_call_config(self) -> Optional[Dict]:
        """
        Get call configuration from Redis - this matches the Node.js getCalls() function
        The external system (system-api-v2) should store this config when call starts
        """
        try:
            config_data = await self.redis.get(self.call_key)

            if config_data:
                config_dict = json.loads(config_data)
                logger.debug(f"Found call config in Redis for {self.call_key}")
                return config_dict

            logger.warning(f"No config found for call {self.call_key}, using defaults")
            return None

        except Exception as e:
            logger.error(f"Error getting call config for {self.call_id}: {e}")
            return None

    async def store_call_data(self, call_data: Dict[str, Any]):
        """Store initial call configuration data with expiration"""
        try:
            data = json.dumps(call_data)
            # Set expiration to 1 hour (3600 seconds)
            await self.redis.setex(self.call_key, 3600, data)
            logger.debug(f"Stored call data for {self.call_key}")
        except Exception as e:
            logger.error(f"Error storing call data for {self.call_id}: {e}")

    async def get_call_data(self) -> Optional[Dict[str, Any]]:
        """Retrieve call configuration data"""
        try:
            data = await self.redis.get(self.call_key)
            if data:
                return json.loads(data)
            return None
        except Exception as e:
            logger.error(f"Error getting call data for {self.call_id}: {e}")
            return None

    async def add_message(self, role: str, content: str):
        """Add a message to the conversation with efficient list operations"""
        try:
            message = {
                "role": role,
                "content": content,
                "timestamp": asyncio.get_event_loop().time(),
            }

            # Use pipeline for atomic operations
            async with self.redis.pipeline() as pipe:
                pipe.lpush(self.conversation_key, json.dumps(message))
                pipe.expire(self.conversation_key, 3600)  # 1 hour expiration
                await pipe.execute()

            logger.debug(
                f"Added {role} message to conversation {self.conversation_key}"
            )

        except Exception as e:
            logger.error(f"Error adding message for {self.call_id}: {e}")

    async def get_conversation(self) -> List[Dict[str, Any]]:
        """Get full conversation history efficiently"""
        try:
            messages = await self.redis.lrange(self.conversation_key, 0, -1)
            conversation = []

            for msg in reversed(messages):
                try:
                    conversation.append(json.loads(msg))
                except json.JSONDecodeError:
                    logger.warning(
                        f"Invalid JSON in conversation {self.call_id}: {msg}"
                    )

            return conversation

        except Exception as e:
            logger.error(f"Error getting conversation for {self.call_id}: {e}")
            return []

    async def add_function_call(
        self, function_name: str, arguments: Dict, tool_call_id: str
    ):
        """Add function call to conversation with atomic operations"""
        try:
            function_call_message = {
                "role": "assistant",
                "content": None,
                "tool_calls": [
                    {
                        "id": tool_call_id,
                        "type": "function",
                        "function": {
                            "name": function_name,
                            "arguments": json.dumps(arguments),
                        },
                    }
                ],
                "timestamp": asyncio.get_event_loop().time(),
                "type": "function_call",
            }

            # Use pipeline for atomic operations
            async with self.redis.pipeline() as pipe:
                pipe.lpush(self.conversation_key, json.dumps(function_call_message))
                pipe.expire(self.conversation_key, 3600)
                await pipe.execute()

            logger.debug(
                f"Added function call {function_name} to conversation {self.conversation_key}"
            )

        except Exception as e:
            logger.error(f"Error adding function call for {self.call_id}: {e}")

    async def add_function_result(self, tool_call_id: str, result: Any):
        """Add function result to conversation with atomic operations"""
        try:
            result_message = {
                "role": "tool",
                "tool_call_id": tool_call_id,
                "content": json.dumps(result)
                if not isinstance(result, str)
                else result,
                "timestamp": asyncio.get_event_loop().time(),
                "type": "function_result",
            }

            # Use pipeline for atomic operations
            async with self.redis.pipeline() as pipe:
                pipe.lpush(self.conversation_key, json.dumps(result_message))
                pipe.expire(self.conversation_key, 3600)
                await pipe.execute()

            logger.debug(
                f"Added function result for {tool_call_id} to conversation {self.conversation_key}"
            )

        except Exception as e:
            logger.error(f"Error adding function result for {self.call_id}: {e}")

    async def cleanup_call(self):
        """Remove all call-related data efficiently"""
        try:
            # Use pipeline for atomic cleanup
            async with self.redis.pipeline() as pipe:
                pipe.delete(self.call_key)
                pipe.delete(self.conversation_key)
                await pipe.execute()

            logger.debug(f"Cleaned up Redis data for call {self.call_id}")

        except Exception as e:
            logger.error(f"Error cleaning up call data for {self.call_id}: {e}")

    async def get_conversation_for_llm(self) -> List[Dict[str, Any]]:
        """Get conversation in OpenAI format for LLM with optimized processing"""
        try:
            conversation = await self.get_conversation()

            # Convert to OpenAI format efficiently
            llm_messages = []

            for msg in conversation:
                msg_role = msg.get("role")
                msg_type = msg.get("type")

                if msg_type == "function_call":
                    llm_messages.append(
                        {
                            "role": msg_role,
                            "content": msg.get("content"),
                            "tool_calls": msg.get("tool_calls"),
                        }
                    )
                elif msg_type == "function_result":
                    llm_messages.append(
                        {
                            "role": msg_role,
                            "tool_call_id": msg.get("tool_call_id"),
                            "content": msg.get("content"),
                        }
                    )
                else:
                    llm_messages.append(
                        {"role": msg_role, "content": msg.get("content")}
                    )

            return llm_messages

        except Exception as e:
            logger.error(f"Error getting conversation for LLM {self.call_id}: {e}")
            return []

    async def extend_expiration(self, seconds: int = 3600):
        """Extend expiration time for call data during active calls"""
        try:
            async with self.redis.pipeline() as pipe:
                pipe.expire(self.call_key, seconds)
                pipe.expire(self.conversation_key, seconds)
                await pipe.execute()

            logger.debug(
                f"Extended expiration for call {self.call_id} by {seconds} seconds"
            )

        except Exception as e:
            logger.error(f"Error extending expiration for {self.call_id}: {e}")

    async def get_call_stats(self) -> Dict[str, Any]:
        """Get call statistics for monitoring"""
        try:
            conversation_length = await self.redis.llen(self.conversation_key)
            call_exists = await self.redis.exists(self.call_key)

            return {
                "call_id": self.call_id,
                "conversation_length": conversation_length,
                "call_config_exists": bool(call_exists),
                "timestamp": asyncio.get_event_loop().time(),
            }

        except Exception as e:
            logger.error(f"Error getting call stats for {self.call_id}: {e}")
            return {}
