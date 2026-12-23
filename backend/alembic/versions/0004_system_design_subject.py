"""Register the System Design subject for the optional FastAPI content backend."""

import uuid

import sqlalchemy as sa

from alembic import op

revision = "0004"
down_revision = "0003"
branch_labels = None
depends_on = None


def upgrade() -> None:
    sheets = sa.table(
        "sheets",
        sa.column("id", sa.String),
        sa.column("slug", sa.String),
        sa.column("title", sa.String),
        sa.column("description", sa.Text),
        sa.column("sort_order", sa.Integer),
    )
    op.bulk_insert(
        sheets,
        [
            dict(
                id=str(uuid.uuid4()),
                slug="system-design",
                title="System Design",
                description=(
                    "Reason about scale, data, reliability, and the tradeoffs in real systems."
                ),
                sort_order=6,
            )
        ],
    )


def downgrade() -> None:
    # Existing foreign keys prevent this from deleting a subject with revisions.
    op.execute(sa.text("DELETE FROM sheets WHERE slug = 'system-design'"))
