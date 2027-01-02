"""Centralised configuration loaded from environment / .env file.

Every KNMI service has its own key, all consumed as a bare `Authorization: <key>`
header (or as the MQTT connection password). Keys live in environment variables
only — never in source.
"""

from __future__ import annotations

from pathlib import Path
from typing import Literal

from pydantic import Field, SecretStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

_SHORTEST_OPS_KEY = 32


class Settings(BaseSettings):
    """Runtime configuration for the OpenWeer Python services."""

    model_config = SettingsConfigDict(
        env_file=(".env", "../.env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # KNMI service-specific keys.
    knmi_open_data_api_key: SecretStr = Field(
        default=SecretStr(""),
        validation_alias="KNMI_OPEN_DATA_API_KEY",
    )
    knmi_notification_api_key: SecretStr = Field(
        default=SecretStr(""),
        validation_alias="KNMI_NOTIFICATION_API_KEY",
    )
    knmi_edr_api_key: SecretStr = Field(
        default=SecretStr(""),
        validation_alias="KNMI_EDR_API_KEY",
    )
    knmi_wms_api_key: SecretStr = Field(
        default=SecretStr(""),
        validation_alias="KNMI_WMS_API_KEY",
    )

    # GreenPT (LLM provider) — used by the /api/chat proxy.
    greenpt_api_key: SecretStr = Field(
        default=SecretStr(""),
        validation_alias="OPENWEER_GREENPT_API_KEY",
    )
    greenpt_model: str = Field(
        default="deepseek-v4.1-flash-1214",
        validation_alias="OPENWEER_GREENPT_MODEL",
    )

    data_dir: Path = Field(
        default=Path("./data"),
        validation_alias="OPENWEER_DATA_DIR",
    )
    public_site_url: str = Field(
        default="https://openweer.nl",
        validation_alias="PUBLIC_SITE_URL",
    )
    log_level: str = Field(default="INFO", validation_alias="OPENWEER_LOG_LEVEL")

    # ---- APNs (rain push notifications) ----
    apns_bundle_id: str = Field(default="nl.openweer.app", validation_alias="APNS_BUNDLE_ID")
    apns_key_id: str | None = Field(default=None, validation_alias="APNS_KEY_ID")
    apns_team_id: str | None = Field(default=None, validation_alias="APNS_TEAM_ID")
    apns_private_key_path: Path | None = Field(
        default=None, validation_alias="APNS_PRIVATE_KEY_PATH"
    )
    apns_environment: Literal["sandbox", "production"] = Field(
        default="sandbox", validation_alias="APNS_ENVIRONMENT"
    )

    @field_validator("apns_key_id", "apns_team_id", "apns_private_key_path", mode="before")
    @classmethod
    def _empty_env_is_none(cls, v: object) -> object:
        # APNS_KEY_ID= (empty) must mean "APNs off", not Path('.') / ''.
        return None if v == "" else v
    pusher_interval_seconds: int = Field(
        default=300, ge=60, validation_alias="PUSHER_INTERVAL_SECONDS"
    )
    pusher_dedupe_window_minutes: int = Field(
        # Per-(device, favorite, intensity) cooldown. 3 h covers a typical
        # rain event so the user gets one push, not ~36. See
        # devices/evaluator.py for why the key dropped the time bucket.
        default=180, ge=1, validation_alias="PUSHER_DEDUPE_WINDOW_MINUTES"
    )

    # ---- events research (weekly Wikidata + GreenPT loop) ----
    events_enabled: bool = Field(default=True, validation_alias="EVENTS_ENABLED")
    events_research_interval_hours: int = Field(
        default=168, ge=1, validation_alias="EVENTS_RESEARCH_INTERVAL_HOURS"
    )

    # ---- server checks (deploy/watchdog) ----
    ops_key: SecretStr = Field(
        # Lets Claude read the server's status and ask for a restart. Empty means off.
        default=SecretStr(""),
        validation_alias="OPENWEER_OPS_KEY",
    )

    @field_validator("ops_key")
    @classmethod
    def _long_enough(cls, key: SecretStr) -> SecretStr:
        if 0 < len(key.get_secret_value()) < _SHORTEST_OPS_KEY:
            raise ValueError(f"OPENWEER_OPS_KEY needs at least {_SHORTEST_OPS_KEY} characters")
        return key

    # ---- accessors that surface the raw key only at the I/O boundary ----

    def require_open_data_key(self) -> str:
        return _require(self.knmi_open_data_api_key, "KNMI_OPEN_DATA_API_KEY")

    def require_notification_key(self) -> str:
        return _require(self.knmi_notification_api_key, "KNMI_NOTIFICATION_API_KEY")

    def require_edr_key(self) -> str:
        return _require(self.knmi_edr_api_key, "KNMI_EDR_API_KEY")

    def require_wms_key(self) -> str:
        return _require(self.knmi_wms_api_key, "KNMI_WMS_API_KEY")

    def require_greenpt_key(self) -> str:
        return _require(self.greenpt_api_key, "OPENWEER_GREENPT_API_KEY")


def _require(secret: SecretStr, env_name: str) -> str:
    value = secret.get_secret_value()
    if not value:
        raise RuntimeError(f"{env_name} is not configured. Set it in the environment or .env file.")
    return value


_settings: Settings | None = None


def get_settings() -> Settings:
    """Process-wide settings singleton."""
    global _settings
    if _settings is None:
        _settings = Settings()
    return _settings


def reset_settings_cache() -> None:
    """Test hook: drop the cached settings so the next get_settings() re-reads env."""
    global _settings
    _settings = None
