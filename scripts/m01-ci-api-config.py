# Run only from the fresh local CI project before starting services.
import os, pathlib, re
root = pathlib.Path(os.environ["RUNNER_TEMP"]) / "met-m01-ci"
assert os.environ.get("GITHUB_ACTIONS") == "true" and os.environ.get("RUNNER_ENVIRONMENT") == "github-hosted"
assert pathlib.Path.cwd() == root
toml = root / "supabase/config.toml"
if toml.exists():
    src = toml.read_text()
    src, n = re.subn(r'(?m)^schemas\s*=\s*\[[^\n]*\]', 'schemas = ["met_api"]', src)
    assert n == 1, "Expected exactly one API schemas setting"
    toml.write_text(src)
else:
    candidates = [p for p in (root / "supabase/config.jsonc", root / "supabase/config.json") if p.exists()]
    assert len(candidates) == 1, "Unknown local config format"
    p = candidates[0]
    src, n = re.subn(r'"schemas"\s*:\s*\[[^\]]*\]', '"schemas": ["met_api"]', p.read_text())
    assert n == 1, "Expected exactly one API schemas setting"
    p.write_text(src)
print("Isolated API config: met_api only")
