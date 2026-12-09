"""drop oam_images table

The OAM map endpoints (/api/open-aerial-map/) and the weekly sync that filled
this table were removed: the frontend no longer uses them. Plans resolve OAM
imagery directly against the OAM API (open_aerial_map_service), so nothing
reads this table anymore.

Revision ID: 024_drop_oam_images_table
Revises: 023_add_plan_owner_name
Create Date: 2026-12-03
"""

from alembic import op
import geoalchemy2
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


revision = "024_drop_oam_images_table"
down_revision = "023_add_plan_owner_name"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.drop_index("idx_oam_images_geom", table_name="oam_images")
    op.drop_index("idx_oam_images_acq", table_name="oam_images")
    op.drop_table("oam_images")


def downgrade() -> None:
    op.create_table(
        "oam_images",
        sa.Column("id", sa.String(), nullable=False),
        sa.Column("title", sa.String(), nullable=True),
        sa.Column("bbox", postgresql.ARRAY(sa.Float()), nullable=True),
        sa.Column(
            "geometry",
            geoalchemy2.types.Geometry(geometry_type="POLYGON", srid=4326),
            nullable=True,
        ),
        sa.Column("gsd", sa.Float(), nullable=True),
        sa.Column("acquisition_end", sa.DateTime(timezone=True), nullable=True),
        sa.Column("provider", sa.String(), nullable=True),
        sa.Column("tms_url", sa.String(), nullable=True),
        sa.Column("thumbnail_url", sa.String(), nullable=True),
        sa.Column("synced_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("idx_oam_images_acq", "oam_images", ["acquisition_end"])
    op.create_index(
        "idx_oam_images_geom",
        "oam_images",
        ["geometry"],
        postgresql_using="gist",
    )
