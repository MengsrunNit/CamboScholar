"""create users table

Revision ID: 0001
Revises:
Create Date: 2026-12-25

Matches the schema that Base.metadata.create_all() produced before Alembic.
"""
from alembic import context, op
import sqlalchemy as sa

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "users",
        sa.Column("id", sa.String(36), nullable=False),
        sa.Column("email", sa.String(255), nullable=False),
        sa.Column("username", sa.String(50), nullable=False),
        sa.Column("full_name", sa.String(100), nullable=False),
        sa.Column("hashed_password", sa.String(255), nullable=False),
        sa.Column("role", sa.Enum("student", "admin", name="userrole"), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        sa.Column("is_verified", sa.Boolean(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_users_email", "users", ["email"], unique=True)
    op.create_index("ix_users_username", "users", ["username"], unique=True)


def _refuse_to_delete_users() -> None:
    if context.is_offline_mode():
        return
    if context.get_x_argument(as_dictionary=True).get("allow-data-loss") == "true":
        return
    if op.get_bind().execute(sa.text("SELECT EXISTS (SELECT 1 FROM users)")).scalar():
        raise RuntimeError(
            "Downgrade refused: the users table has rows. Back up first, then run "
            "alembic -x allow-data-loss=true downgrade ..."
        )


def downgrade() -> None:
    _refuse_to_delete_users()
    op.drop_table("users")
    # PostgreSQL keeps the enum type after the table is dropped
    sa.Enum(name="userrole").drop(op.get_bind(), checkfirst=True)
