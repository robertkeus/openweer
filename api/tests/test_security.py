"""SSRF allowlist tests (OWASP A10)."""

from __future__ import annotations

import pytest

from openweer.knmi._security import (
    UrlNotAllowedError,
    assert_download_url,
    assert_knmi_api_url,
    assert_open_data_url,
    assert_wikidata_url,
)


class TestKnmiApiUrl:
    def test_accepts_official_knmi_api_host(self) -> None:
        url = "https://api.dataplatform.knmi.nl/open-data/v1/datasets"
        assert assert_knmi_api_url(url) == url

    def test_accepts_anonymous_subdomain(self) -> None:
        url = "https://anonymous.api.dataplatform.knmi.nl/wms/adaguc-server"
        assert assert_knmi_api_url(url) == url

    def test_rejects_http_scheme(self) -> None:
        with pytest.raises(UrlNotAllowedError, match="non-https"):
            assert_knmi_api_url("http://api.dataplatform.knmi.nl/")

    def test_rejects_arbitrary_host(self) -> None:
        with pytest.raises(UrlNotAllowedError, match="not in the KNMI API allowlist"):
            assert_knmi_api_url("https://evil.example.com/")

    def test_rejects_subdomain_takeover_attempt(self) -> None:
        # `knmi.nl.evil.com` ends with `.evil.com`, must not match the KNMI host.
        with pytest.raises(UrlNotAllowedError):
            assert_knmi_api_url("https://api.dataplatform.knmi.nl.evil.com/")


class TestDownloadUrl:
    def test_accepts_amazonaws_pre_signed_url(self) -> None:
        url = "https://knmi-data.s3.eu-west-1.amazonaws.com/file.h5?X-Amz-Signature=abc"
        assert assert_download_url(url) == url

    def test_accepts_knmi_dataplatform_host(self) -> None:
        url = "https://files.dataplatform.knmi.nl/abc.h5"
        assert assert_download_url(url) == url

    def test_rejects_unknown_host(self) -> None:
        with pytest.raises(UrlNotAllowedError):
            assert_download_url("https://malware.example.com/file.bin")

    def test_rejects_http_download(self) -> None:
        with pytest.raises(UrlNotAllowedError):
            assert_download_url("http://knmi-data.s3.amazonaws.com/file.h5")


class TestWikidataUrl:
    def test_accepts_query_service(self) -> None:
        url = "https://query.wikidata.org/sparql"
        assert assert_wikidata_url(url) == url

    def test_rejects_other_wikimedia_hosts(self) -> None:
        with pytest.raises(UrlNotAllowedError, match="not in the Wikidata allowlist"):
            assert_wikidata_url("https://www.wikidata.org/sparql")

    def test_rejects_http_scheme(self) -> None:
        with pytest.raises(UrlNotAllowedError, match="non-https"):
            assert_wikidata_url("http://query.wikidata.org/sparql")


class TestDwdUrl:
    def test_accepts_the_open_data_server(self) -> None:
        url = "https://opendata.dwd.de/weather/radar/composite/rv/x.tar"
        assert assert_open_data_url(url) == url

    @pytest.mark.parametrize(
        "url",
        [
            "https://www.dwd.de/x.tar",
            "https://opendata.dwd.de.evil.com/x.tar",
            "http://opendata.dwd.de/x.tar",
        ],
    )
    def test_rejects_anything_else(self, url: str) -> None:
        with pytest.raises(UrlNotAllowedError):
            assert_open_data_url(url)
