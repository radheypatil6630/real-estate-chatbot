from rest_framework.decorators import api_view
from rest_framework.response import Response

@api_view(["POST"])
def analyze_query(request):
    query = request.data.get("query", "").lower()

    # --- Temporary mock output (NO EXCEL YET) ---
    # PDF requires summary + chart + table
    # We return simple sample structure to test frontend

    summary = "This is a sample summary response for your query."

    chart = {
        "labels": ["2021", "2022", "2023"],
        "datasets": [
            {
                "label": "Price",
                "data": [5000, 5500, 6000]
            },
            {
                "label": "Demand",
                "data": [100, 130, 160]
            }
        ]
    }

    table = [
        {"year": 2021, "area": "Sample Area", "price": 5000, "demand": 100},
        {"year": 2022, "area": "Sample Area", "price": 5500, "demand": 130},
        {"year": 2023, "area": "Sample Area", "price": 6000, "demand": 160},
    ]

    return Response({
        "summary": summary,
        "chart": chart,
        "table": table
    })
