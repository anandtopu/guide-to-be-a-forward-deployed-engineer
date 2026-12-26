"""Run the catalog checks and each lesson's tests in a fresh process."""

from pathlib import Path
import subprocess
import sys


ROOT = Path(__file__).resolve().parents[1]


def run(*args):
    print("+ python3 -B", *args, flush=True)
    result = subprocess.run([sys.executable, "-B", *args], cwd=ROOT)
    if result.returncode:
        raise SystemExit(result.returncode)


def main():
    run("tools/roadmap.py", "check")
    run("tools/maps.py", "--check")
    run("tools/levels.py", "--check")
    run("tools/glossary.py", "--check")
    run("tools/quiz.py", "--check")
    run("tools/example.py", "--all")
    # Lessons may share module names such as lab.py. Discover them separately.
    for directory in [ROOT / "tools", *sorted((ROOT / "lessons").iterdir())]:
        if not directory.is_dir():
            continue
        if any(directory.glob("test_*.py")):
            run("-m", "unittest", "discover", "-s", str(directory.relative_to(ROOT)), "-v")
        elif any(directory.glob("*.py")):
            raise SystemExit(f"Missing test_*.py for {directory.name}")


if __name__ == "__main__":
    main()
