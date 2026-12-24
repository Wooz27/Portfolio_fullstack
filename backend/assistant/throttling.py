from rest_framework.throttling import ScopedRateThrottle


class CloudflareScopedRateThrottle(ScopedRateThrottle):
    """Use the visitor's real IP behind Cloudflare Tunnel / Nginx instead of 127.0.0.1."""

    def get_ident(self, request) -> str:
        cf_ip = (request.META.get("HTTP_CF_CONNECTING_IP") or "").strip()
        if cf_ip:
            return cf_ip
        xff = (request.META.get("HTTP_X_FORWARDED_FOR") or "").strip()
        if xff:
            return xff.split(",")[0].strip()
        return super().get_ident(request)
