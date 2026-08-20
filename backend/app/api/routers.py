"""
Main API router.
Combines all individual endpoint routers into a single router.
"""

from fastapi import APIRouter
from app.modules.health import routes as health
from app.modules.auth import routes as auth
from app.modules.users import routes as users
from app.modules.audit import routes as audit
from app.modules.inventory import routes as inventory
from app.modules.sales import routes as sales
from app.modules.customers import routes as customers
from app.modules.suppliers import routes as suppliers

api_router = APIRouter()

# Include the health check router
api_router.include_router(health.router, tags=["health"])
# Include the auth and users routers
api_router.include_router(auth.router, prefix="/auth", tags=["login"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
# Include the audit router
api_router.include_router(audit.router, prefix="/audit", tags=["audit"])
# Include the inventory router
api_router.include_router(inventory.router, prefix="/inventory", tags=["inventory"])
# Include the sales router
api_router.include_router(sales.router, prefix="/sales", tags=["sales"])
# Include the customers router
api_router.include_router(customers.router, prefix="/customers", tags=["customers"])
# Include the suppliers router
api_router.include_router(suppliers.router, prefix="/suppliers", tags=["suppliers"])
