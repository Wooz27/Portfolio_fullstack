from rest_framework.throttling import AnonRateThrottle, SimpleRateThrottle


def _real_client_ip(request, fallback: str) -> str:
    cf_ip = (request.META.get("HTTP_CF_CONNECTING_IP") or "").strip()
    if cf_ip:
        return cf_ip
    xff = (request.META.get("HTTP_X_FORWARDED_FOR") or "").strip()
    if xff:
        return xff.split(",")[0].strip()
    return fallback


class CloudflareIPRateThrottle(SimpleRateThrottle):
    """Throttle requests by real client IP behind Cloudflare Tunnel / Nginx."""

    def get_ident(self, request) -> str:
        return _real_client_ip(request, super().get_ident(request))

    def get_cache_key(self, request, view):
        return self.cache_format % {
            "scope": self.scope,
            "ident": self.get_ident(request),
        }


class CloudflareAssistantBurstThrottle(CloudflareIPRateThrottle):
    scope = "assistant"


class CloudflareAssistantDailyThrottle(CloudflareIPRateThrottle):
    scope = "assistant_daily"


class CloudflareAnonRateThrottle(AnonRateThrottle):
    scope = "anon"

    def get_ident(self, request) -> str:
        return _real_client_ip(request, super().get_ident(request))
