"""Emit bounded redacted startup diagnostics, never raw status/config or credentials."""
import os, pathlib, re, subprocess, sys
assert os.environ.get("GITHUB_ACTIONS") == "true" and os.environ.get("RUNNER_ENVIRONMENT") == "github-hosted"
assert len(sys.argv)==2 and sys.argv[1] in ("db","api")
root=pathlib.Path(os.environ["RUNNER_TEMP"])
p=root/("met-m01-"+sys.argv[1]+"-start.log")
assert (root/"met-m01-ci").is_dir()
# Restrict to diagnostic lines. Omit credential-bearing lines entirely.
sensitive=re.compile(r"(?i)password|passwd|secret|token|api.?key|authorization|bearer|credential|jwt|dsn|connection.?string|private.?key|publishable|service.?role|postgres(?:ql)?://")
interesting=re.compile(r"(?i)error|fail|warn|unhealthy|health.check|timeout|timed out|denied|no space|pull|not found|cannot|unable|refused|fatal|conflict|exit|starting|stopping|container")
ansi=re.compile(r"\x1b\[[0-?]*[ -/]*[@-~]")
if p.exists():
    emitted=[]
    omitted=0
    for raw in p.read_text(errors="replace").splitlines():
        line=ansi.sub("",raw).strip()
        if not interesting.search(line): continue
        if sensitive.search(line): omitted+=1;continue
        line=re.sub(r"(?i)\b(?:https?|ftp)://[^\s]+","[url]",line)
        line=re.sub(r"\b[A-Za-z0-9_+=./-]{32,}\b","[long-value]",line)
        line=re.sub(r"[\w.+-]+@[\w.-]+","[email]",line)
        line="".join(c for c in line if c.isprintable())
        emitted.append(line[:400])
    print("Startup diagnostics (last 60 matching lines, credential-bearing lines omitted):")
    for line in emitted[-60:]:print("  "+line)
    print("Credential-related diagnostic lines omitted:",omitted)
else: print("Startup log missing")
# No container inspect environment, status output or raw service logs.
r=subprocess.run(["docker","ps","-a","--format","{{.Names}} {{.Status}}"],capture_output=True,text=True,timeout=15)
for line in r.stdout.splitlines():
    if "met-m01-ci" in line:print("  "+line[:300])
print("Startup failed; do not bypass health checks. Original log remains runner-local.")
