# MY_NEW_BRAND Insurance Enrollment Application

<!-- MY_NEW_BRAND: Former product and architecture branding was replaced; the diagram itself still needs a professional brand review. -->

## Technical Documentation

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Infrastructure Setup](#infrastructure-setup)
  - [Asterisk Configuration](#asterisk-configuration)
  - [Application Stack](#application-stack)
- [Third-Party Services](#third-party-services)

## Overview

The **MY_NEW_BRAND Insurance Enrollment Application** is an AI-enabled voice-accessible platform that streamlines the insurance enrollment process. The system leverages:

- Conversational AI for natural interactions
- Voice interface for self-service enrollment
- Plan comparison and recommendation capabilities
- HIPAA-compliant security measures

The platform enables clients to complete their insurance enrollment process through voice interactions over the phone, ensuring both ease of use and data security.

## Architecture

### Core Components

1. **Voice Processing System**

   - Asterisk PBX for call handling
   - Twilio SIP integration
   - RTP packet management

2. **AI Services Layer**

   - LLM processing via OpenAI
   - Speech-to-Text via Deepgram
   - Text-to-Speech via ElevenLabs

3. **Data Management**
   - Redis for Agent data caching
   - Secure data storage
   - HIPAA-compliant data handling

### Technical Architecture Diagram

The following diagram illustrates the high-level technical architecture of the MY_NEW_BRAND Insurance Enrollment Application:

![MY_NEW_BRAND Technical Architecture](MY_NEW_BRAND-ARCHITECTURE.jpeg)

The architecture is designed with the following key principles:

1. **Separation of Concerns**

   - Voice processing is isolated in the Asterisk layer
   - AI services are centralized in the OpenAI Services
   - Data management is handled by dedicated services

2. **Security Layers**

   - External access limited to Twilio SIP endpoints
   - Internal services protected by network isolation
   - HIPAA-compliant data handling throughout

3. **Service Communication**

   - RESTful APIs between internal services
   - Redis for real-time data sharing
   - Secure outbound connections to external services

4. **Scalability**
   - Modular design for independent scaling
   - Stateless service architecture
   - Distributed data management

## Infrastructure Setup

### Asterisk Configuration

#### System Requirements

- **OS**: Debian 12 or compatible Linux distribution
- **Version**: 18.26
- **Download**: [Asterisk Official Download](https://downloads.asterisk.org/pub/telephony/asterisk/asterisk-18-current.tar.gz)

#### Required Dependencies

```bash
apt -y install build-essential git curl wget libnewt-dev libssl-dev \
libncurses5-dev subversion libsqlite3-dev libjansson-dev libxml2-dev \
uuid-dev
```

#### Port Configuration

| Port Range  | Protocol | Purpose         |
| ----------- | -------- | --------------- |
| 8089        | TCP      | General Service |
| 5038        | TCP      | AMI Connection  |
| 5060, 5061  | TCP      | Twilio SIP      |
| 10000-20000 | UDP      | RTP Packets     |

#### Security Configuration

- Dedicated Linux user `asterisk` for service operation
- Public IP exposure for Twilio SIP (Port 5060)
- Secure connection handling

### Application Stack

#### OpenAI Services

- Primary AI processing service
- Integrates with:
  - OpenAI for LLM
  - Deepgram for STT
  - ElevenLabs for TTS
- Redis integration for Agent data
- Internal network access only

#### SystemAPI

- CRUD operations handler
- UI API endpoint provider
- Internal network access only

#### PyAPI

- JSON processing from OpenAI Service
- HS-specific implementation
- Outbound connection to HS server
- Internal network access only

#### WebAdmin

- Administrative UI interface
- SystemAPI integration
- Basic CRUD operations
- Internal network access only

## Third-Party Services

### Required Subscriptions

1. **Deepgram**

   - Speech-to-Text processing

2. **ElevenLabs**

   - Text-to-Speech generation

3. **OpenAI**
   - Language model processing

### Environment Configuration

- All service ports configurable via `.env` files
- Secure credential management
- API key storage

---

_Note: All internal services are configured for private network access only, ensuring security and data protection._
