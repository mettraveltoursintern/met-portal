# Shared test guard: no network/database target supplied by caller.
import os, pathlib, subprocess
ROOT = pathlib.Path(os.environ["RUNNER_TEMP"]) / "met-m01-ci"
assert os.environ.get("GITHUB_ACTIONS") == "true" and os.environ.get("RUNNER_ENVIRONMENT") == "github-hosted"
assert ROOT.is_dir()
DB = "supabase_db_met-m01-ci"
names = subprocess.check_output(["docker","ps","--format","{{.Names}}"],text=True).splitlines()
assert names.count(DB) == 1, "Exact disposable local DB required"
CMD = ["docker","exec","-i",DB,"psql","-X","-qAt","-U","postgres","-d","postgres","-v","ON_ERROR_STOP=1","-v","VERBOSITY=verbose"]
def sql(query):
    r = subprocess.run(CMD,input=query,text=True,capture_output=True,timeout=25)
    if r.returncode: raise RuntimeError("Local SQL failed: " + r.stderr[-1000:])
    return r.stdout.strip()
