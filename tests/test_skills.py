"""Offline checks for the public skills directory."""

from pathlib import Path
import re
import unittest
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parents[1]
SKILLS = ROOT / "skills"
DIRECTORY = (SKILLS / "README.md").read_text(encoding="utf-8")
LINKS = re.findall(r"\]\(([^)]+)\)", DIRECTORY)


class SkillDirectoryTest(unittest.TestCase):
    def test_every_local_guide_is_listed_once(self):
        guides = [path.relative_to(SKILLS).as_posix() for path in SKILLS.rglob("SKILL.md")]
        linked = [url for url in LINKS if not urlsplit(url).scheme and url.endswith("/SKILL.md")]
        self.assertCountEqual(linked, guides)

    def test_identifiers_are_unique_and_include_local_skills(self):
        names = re.findall(r" · `([a-z0-9-]+)`$", DIRECTORY, re.MULTILINE)
        self.assertEqual(len(names), len(set(names)))
        for guide in SKILLS.rglob("SKILL.md"):
            with self.subTest(guide=guide):
                name = re.search(r"^name: (.+)$", guide.read_text(encoding="utf-8"), re.MULTILINE)
                self.assertIsNotNone(name)
                self.assertIn(name.group(1), names)

    def test_quick_links_cover_each_skill_heading_once(self):
        headings = re.findall(r"^### (.+)$", DIRECTORY, re.MULTILINE)
        anchors = ["#" + heading.lower().replace(" ", "-") for heading in headings]
        self.assertCountEqual([url for url in LINKS if url.startswith("#")], anchors)

    def test_local_links_resolve(self):
        for link in LINKS:
            target = urlsplit(link)
            if target.scheme or not target.path:
                continue
            with self.subTest(link=link):
                path = (SKILLS / target.path).resolve()
                self.assertTrue(path.is_relative_to(ROOT) and path.is_file())
