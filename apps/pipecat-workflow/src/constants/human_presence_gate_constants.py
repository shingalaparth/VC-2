"""
Human Presence Gate (HPG) configuration for outbound calls.

All tunables live here so detection behavior can be adjusted without touching
pipeline wiring. Values can be overridden via environment variables.
"""
import os

# ── Master switch ──────────────────────────────────────────────────────────────
HPG_ENABLED: bool = os.getenv("HPG_ENABLED", "true").lower() in ("true", "1", "yes")

# ── Timers (seconds) ───────────────────────────────────────────────────────────
_listen_timeout_default = os.getenv("HPG_LISTEN_TIMEOUT_SEC", "45")
HPG_LISTEN_TIMEOUT_SEC: float = float(_listen_timeout_default)
# Voicemail analysis runs for the full listen phase (override HPG_VM_WINDOW_SEC to shorten).
HPG_VM_WINDOW_SEC: float = float(
    os.getenv("HPG_VM_WINDOW_SEC", _listen_timeout_default)
)
HPG_VM_GOODBYE_HANGUP_DELAY_SEC: float = float(
    os.getenv("HPG_VM_GOODBYE_HANGUP_DELAY_SEC", "2.0")
)

# ── Detection thresholds ───────────────────────────────────────────────────────
HPG_MIN_CONFIDENCE: float = float(os.getenv("HPG_MIN_CONFIDENCE", "0.55"))
HPG_VM_MIN_WORDS: int = int(os.getenv("HPG_VM_MIN_WORDS", "25"))
HPG_GREET_ON_INTERIM: bool = os.getenv("HPG_GREET_ON_INTERIM", "true").lower() in (
    "true",
    "1",
    "yes",
)

# Voicemail monologue profile (continuous speech without a long pause).
HPG_VM_MONOLOGUE_MIN_SEC: float = float(os.getenv("HPG_VM_MONOLOGUE_MIN_SEC", "8.0"))
HPG_VM_PAUSE_MAX_SEC: float = float(os.getenv("HPG_VM_PAUSE_MAX_SEC", "1.5"))

# Short interactive utterance (e.g. "who is this?").
HPG_SHORT_UTTERANCE_MAX_WORDS: int = int(os.getenv("HPG_SHORT_UTTERANCE_MAX_WORDS", "4"))
HPG_SHORT_UTTERANCE_MAX_SEC: float = float(os.getenv("HPG_SHORT_UTTERANCE_MAX_SEC", "3.0"))

# Two-way pattern: speech → brief pause → speech again.
HPG_TWO_WAY_PAUSE_MAX_SEC: float = float(os.getenv("HPG_TWO_WAY_PAUSE_MAX_SEC", "2.0"))

# Single-word interim debounce — avoids false human on voicemail greetings starting with "Hi".
HPG_SINGLE_WORD_INTERIM_DEBOUNCE_SEC: float = float(
    os.getenv("HPG_SINGLE_WORD_INTERIM_DEBOUNCE_SEC", "0.35")
)

# ── Human-open phrases (bilingual — always checked regardless of agent language) ─
# Single-word entries only match short bursts (≤3 words) to avoid voicemail false positives.
# Multi-word phrases match as substrings. Include common STT mishearings (helo, ola, alo).
HUMAN_OPEN_PHRASES_EN: tuple[str, ...] = (
    # Greetings
    "hello",
    "helo",
    "hullo",
    "hi",
    "hey",
    "hiya",
    "howdy",
    "hi there",
    "hello there",
    "hey there",
    "good morning",
    "good afternoon",
    "good evening",
    "morning",
    "afternoon",
    "evening",
    # Affirmative pickup ("Yes?" / "Yeah?")
    "yes",
    "yeah",
    "yep",
    "yup",
    "ya",
    "yeh",
    "yea",
    "uh huh",
    "uh-huh",
    "mhm",
    "mmhmm",
    "mm-hmm",
    "sure",
    "ok",
    "okay",
    "alright",
    "right",
    # Identity / engagement
    "speaking",
    "this is",
    "who is this",
    "what is this",
    "who's this",
    "whos this",
    "what's this",
    "whats this",
    "who is calling",
    "who's calling",
    "whos calling",
    "can I help you",
    "how can I help",
    "go ahead",
    "what do you want",
    "anyone there",
    "excuse me",
)

HUMAN_OPEN_PHRASES_ES: tuple[str, ...] = (
    # Greetings
    "hola",
    "ola",
    "halo",
    "aló",
    "alo",
    "bueno",
    "buenas",
    "buen día",
    "buen dia",
    "buenos días",
    "buenos dias",
    "buenas tardes",
    "buenas noches",
    "qué tal",
    "que tal",
    # Affirmative pickup ("¿Sí?" / "Dígame")
    "sí",
    "si",
    "claro",
    "vale",
    "ok",
    "okey",
    "órale",
    "orale",
    "mande",
    "diga",
    "dígame",
    "digame",
    "dime",
    # Identity / engagement
    "presente",
    "habla",
    "soy yo",
    "a la orden",
    "con gusto",
    "quién habla",
    "quien habla",
    "quién es",
    "quien es",
    "de quién",
    "de quien",
    "de parte de quién",
    "de parte de quien",
    "de dónde",
    "de donde",
    "quién llama",
    "quien llama",
    "en qué puedo ayudar",
    "en que puedo ayudar",
    "dígame en qué",
    "digame en que",
)

HUMAN_OPEN_PHRASES: tuple[str, ...] = HUMAN_OPEN_PHRASES_EN + HUMAN_OPEN_PHRASES_ES

# ── Voicemail keywords (bilingual) ─────────────────────────────────────────────
# Common carrier, mobile, and business voicemail greeting patterns (EN + ES).
# Matched against accent-stripped normalized transcript. Longer phrases preferred
# where a short substring could appear in live conversation.
VOICEMAIL_KEYWORDS_EN: tuple[str, ...] = (
    # Classic mobile / carrier
    "leave a message",
    "leave your message",
    "please leave your message",
    "please leave a message",
    "leave your name and number",
    "leave your name and phone",
    "after the tone",
    "after the beep",
    "at the tone",
    "at the sound",
    "at the sound of the tone",
    "please record your message",
    "please record a message",
    "record your message",
    "record a message",
    "when you have finished recording",
    "when you are finished recording",
    "when you are done recording",
    "you may hang up",
    "mailbox",
    "voice mailbox",
    "voicemail",
    "voice mail",
    "voice messaging system",
    "automated voice messaging",
    "automated messaging system",
    # Unavailable / can't answer
    "not available",
    "is not available",
    "unavailable to take your call",
    "unable to take your call",
    "can't take your call",
    "cannot take your call",
    "can't come to the phone",
    "cannot come to the phone",
    "unable to answer",
    "not able to answer",
    "away from the phone",
    "away from my phone",
    "step away from the phone",
    # Forwarded / reached
    "your call has been forwarded",
    "call has been forwarded",
    "forwarded to voicemail",
    "forwarded to voice mail",
    "forwarded to an automated",
    "you have reached",
    "you've reached",
    "reached the voicemail",
    "reached the voice mailbox",
    "the person you are trying to reach",
    "the person you have reached",
    "the party you have reached",
    "the subscriber you have called",
    "the number you have reached",
    "the number you have dialed",
    "the number you have called",
    # Callback promises (typical VM closings)
    "get back to you",
    "return your call",
    "call you back",
    "sorry i missed your call",
    "sorry we missed your call",
    "sorry i missed you",
    # IVR-style VM prompts
    "press pound",
    "press hash",
    "mailbox is full",
    "please try again later",
)

VOICEMAIL_KEYWORDS_ES: tuple[str, ...] = (
    # Classic mobile / carrier
    "deje su mensaje",
    "deja tu mensaje",
    "deje su nombre",
    "deje su numero",
    "deje un mensaje",
    "dejar mensaje",
    "dejar su mensaje",
    "después del tono",
    "despues del tono",
    "al final del tono",
    "después de la señal",
    "despues de la senal",
    "después del pitido",
    "despues del pitido",
    "grabe su mensaje",
    "grave su mensaje",
    "grabar su mensaje",
    "grabar un mensaje",
    "tono gravado",
    "tono grabado",
    "señal grabada",
    "senal grabada",
    # Buzón / contestador
    "buzón de voz",
    "buzon de voz",
    "buzón de mensajes",
    "buzon de mensajes",
    "casilla de voz",
    "correo de voz",
    "mensaje de voz",
    "servicio de buzón",
    "servicio de buzon",
    "contestador automático",
    "contestador automatico",
    "contestador digital",
    # Unavailable / can't answer
    "no está disponible",
    "no esta disponible",
    "no se encuentra",
    "no se encuentra disponible",
    "no puede contestar",
    "no puede atender",
    "no puede atender su llamada",
    "no puede tomar su llamada",
    "no está en este momento",
    "no esta en este momento",
    "no puedo contestar",
    "no puedo atender",
    "no estoy disponible",
    # Reached / forwarded
    "ha llamado a",
    "ha marcado al",
    "su llamada ha sido reenviada",
    "llamada ha sido reenviada",
    "llamada se reenvió",
    "llamada se reenvio",
    "reenviada al buzón",
    "reenviada al buzon",
    "la persona con la que intenta",
    "la persona a la que llama",
    "el número que usted marcó",
    "el numero que usted marco",
    "el número que ha marcado",
    "el numero que ha marcado",
    # Callback / closings
    "gracias por llamar",
    "devolver su llamada",
    "devolverle la llamada",
    "regresar su llamada",
    "llame más tarde",
    "llame mas tarde",
    "intente más tarde",
    "intente mas tarde",
    "vuelva a llamar",
    # IVR-style VM prompts
    "presione numeral",
    "marque la tecla",
    "buzón lleno",
    "buzon lleno",
)

VOICEMAIL_KEYWORDS: tuple[str, ...] = VOICEMAIL_KEYWORDS_EN + VOICEMAIL_KEYWORDS_ES

# ── Transfer / extension routing (bilingual) ────────────────────────────────────
# PBX, intercom, or IVR transferring to another extension. When detected the bot
# stays silent and keeps listening — this is NOT voicemail and NOT a live human.
TRANSFER_KEYWORDS_EN: tuple[str, ...] = (
    "transferring your call",
    "transfer your call",
    "transferring you",
    "transfer you to",
    "being transferred",
    "being transferred to",
    "call is being transferred",
    "transferred to extension",
    "transfer to extension",
    "to another extension",
    "another extension",
    "please hold while",
    "please hold",
    "hold while i transfer",
    "hold while we transfer",
    "hold while your call",
    "one moment while",
    "just a moment while",
    "connecting you",
    "connecting your call",
    "connecting to extension",
    "we are connecting",
    "we're connecting",
    "routing your call",
    "route your call",
    "put you through",
    "putting you through",
    "please stay on the line",
    "stay on the line while",
    "stay on the line",
    "please wait while",
    "wait while we transfer",
    "wait while i transfer",
    "if you know your party's extension",
    "if you know the extension",
    "dial the extension",
    "enter the extension",
    "press 1 to reach",
    "press one to reach",
    "press 1 for",
    "press one for",
    "extension please hold",
    "while we connect",
    "while i connect",
    "while your call is transferred",
)

TRANSFER_KEYWORDS_ES: tuple[str, ...] = (
    "transferiendo su llamada",
    "transfiriendo su llamada",
    "transfiriendo la llamada",
    "transferir su llamada",
    "transferencia a la extension",
    "transferencia a extension",
    "a otra extension",
    "otra extension",
    "un momento por favor",
    "un momento mientras",
    "espere en linea",
    "espere en la linea",
    "mantengase en linea",
    "mantenga la linea",
    "por favor espere",
    "por favor aguarde",
    "conectando su llamada",
    "conectando con",
    "conectando la llamada",
    "le estamos transfiriendo",
    "estamos transfiriendo",
    "lo estamos transfiriendo",
    "esta siendo transferida",
    "está siendo transferida",
    "transferida a la extension",
    "transferida a extension",
    "comunicando con",
    "lo comunicamos con",
    "redirigiendo su llamada",
    "remitiendo su llamada",
    "marque la extension",
    "marque extension",
    "si conoce la extension",
    "si sabe la extension",
    "presione 1 para",
    "presione uno para",
    "en espera",
    "mientras transferimos",
    "mientras lo transferimos",
    "mientras conectamos",
    "en linea mientras",
)

TRANSFER_KEYWORDS: tuple[str, ...] = TRANSFER_KEYWORDS_EN + TRANSFER_KEYWORDS_ES

# ── Voicemail goodbye scripts ──────────────────────────────────────────────────
HPG_VM_GOODBYE_EN: str = os.getenv(
    "HPG_VM_GOODBYE_EN",
    "Hi, it looks like we've reached your voicemail. "
    "Feel free to call us back, or we'll try contacting you again in a few days. "
    "Have a great day!",
)

HPG_VM_GOODBYE_ES: str = os.getenv(
    "HPG_VM_GOODBYE_ES",
    "Hola, parece que hemos llegado a su buzón de voz. "
    "Siéntase libre de llamarnos, o volveremos a contactarle en unos días. "
    "¡Que tenga un excelente día!",
)

HPG_LISTEN_TIMEOUT_GOODBYE_EN: str = os.getenv(
    "HPG_LISTEN_TIMEOUT_GOODBYE_EN",
    "We weren't able to reach you just now. "
    "Feel free to call us back, or we'll try contacting you again in a few days. "
    "Have a great day!",
)

HPG_LISTEN_TIMEOUT_GOODBYE_ES: str = os.getenv(
    "HPG_LISTEN_TIMEOUT_GOODBYE_ES",
    "No pudimos comunicarnos con usted en este momento. "
    "Siéntase libre de llamarnos, o volveremos a contactarle en unos días. "
    "¡Que tenga un excelente día!",
)

# ── Call phases ────────────────────────────────────────────────────────────────
CALL_PHASE_LISTENING = "listening"
CALL_PHASE_CONVERSATION = "conversation"
CALL_PHASE_VOICEMAIL_ENDING = "voicemail_ending"

# ── Detection outcomes ───────────────────────────────────────────────────────────
OUTCOME_NONE = "none"
OUTCOME_HUMAN = "human"
OUTCOME_VOICEMAIL = "voicemail"
OUTCOME_TRANSFER = "transfer"
