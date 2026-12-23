import json
import uuid
from pathlib import Path

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.api.sheets import get_sheet, list_sheets
from app.content_import import import_draft, publish_revision
from app.content_manifest import load_manifest
from app.db.base import Base
from app.models import Sheet

CONTENT = Path(__file__).resolve().parents[2] / "content"
SUBJECTS = ["oops", "dbms", "os", "cn", "system-design"]


@pytest.mark.parametrize("slug", SUBJECTS)
def test_core_curriculum_has_ordered_practice_and_supporting_reading(slug):
    manifest = load_manifest(CONTENT / "published" / f"{slug}.json")
    assert manifest.slug == slug
    assert len(manifest.steps) == 10
    titles = []
    for step in manifest.steps:
        assert len(step.topics) == 3
        for topic in step.topics:
            assert topic.items[0].kind == "concept"
            assert topic.items[0].source_url is not None
            questions = [item for item in topic.items if item.kind == "practice"]
            assert [item.stable_key for item in questions] == ["explain", "apply", "reason"]
            for question in questions:
                assert question.source_url is not None
                assert question.source_url.scheme == "https"
                assert question.content_url is not None
                titles.append(question.title)
    assert len(titles) == 90
    assert len(set(titles)) == len(titles)


def test_original_dsa_question_identities_remain_available_for_saved_progress():
    manifest = load_manifest(CONTENT / "published/dsa.json")
    current = {
        (step.stable_key, topic.stable_key, item.stable_key)
        for step in manifest.steps
        for topic in step.topics
        for item in topic.items
        if item.kind == "practice"
    }
    original = json.loads((CONTENT / "contracts/dsa-original-question-keys.json").read_text())
    assert len(original) == 241
    assert {tuple(key) for key in original} <= current


@pytest.mark.parametrize("slug", SUBJECTS)
def test_new_sheet_can_be_imported_privately_and_published_without_changing_another_sheet(slug):
    engine = create_engine("sqlite+pysqlite:///:memory:")
    Base.metadata.create_all(engine)
    try:
        with Session(engine, autoflush=False) as db:
            db.add_all(
                [
                    Sheet(
                        id=str(uuid.uuid4()), slug=name, title=name, description=name, sort_order=i
                    )
                    for i, name in enumerate(["dsa", slug], 1)
                ]
            )
            db.commit()
            revision = import_draft(db, load_manifest(CONTENT / "published" / f"{slug}.json"))
            assert list_sheets(db) == []
            db.rollback()
            publish_revision(db, slug, revision)
            assert [sheet.slug for sheet in list_sheets(db)] == [slug]
            published = get_sheet(slug, db)
            assert (
                sum(
                    item.kind == "practice"
                    for step in published.steps
                    for topic in step.topics
                    for item in topic.items
                )
                == 90
            )
    finally:
        engine.dispose()
