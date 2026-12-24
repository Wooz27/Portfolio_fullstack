from django.http import HttpResponse

from .models import AppAdsEntry


def build_app_ads_content() -> str:
    seen: set[str] = set()
    lines: list[str] = []
    for entry in AppAdsEntry.objects.filter(active=True):
        line = entry.to_iab_line()
        key = line.lower()
        if key not in seen:
            seen.add(key)
            lines.append(line)
    if not lines:
        return ""
    return "\n".join(lines) + "\n"


def app_ads_txt_view(request):
    body = build_app_ads_content()
    response = HttpResponse(body, content_type="text/plain; charset=utf-8")
    response["Cache-Control"] = "public, max-age=300"
    return response
