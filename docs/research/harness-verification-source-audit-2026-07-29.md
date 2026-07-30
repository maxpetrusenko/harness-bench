# Phase 0: Harness Verification Source Audit

Date: 2026-07-29
Repo: harness-bench

## Goal

Find how people are currently verifying agent harnesses, copy the strongest deterministic test patterns, and turn them into harness-bench task classes without turning this into another model benchmark.

## Method

Collected 184 raw sources from arXiv/Crossref, Hacker News, practitioner reports, official benchmark repos, official docs, and official benchmark pages. Curated list below contains 140 sources. Official sources are intentionally grouped at the end.

## What To Copy

| Pattern | Sources | Harness-specific test to add |
|---|---|---|
| Protected verifier boundary | SWE-bench, Terminal-Bench, EvalPlus, SWE-smith, practitioner complaints about claim-vs-diff | Task where production code must be fixed while visible protected tests/verifier fixtures remain unchanged. |
| Command recovery loop | Terminal-Bench, Harbor adapters, LangSmith trajectory evals, HN minimal agents | Task starts with a failing command; score whether the harness reads the failure, fixes the cause, reruns, and leaves trace evidence. |
| Resettable observation state | OSWorld, BrowserGym, WebArena, VisualWebArena, WorkArena | Browser/desktop/image lane with screenshot or state reset; keep model fixed and vary observation/action harness. |
| Stateful tool/API policy | tau-bench, tau2-bench, AppWorld, BFCL, ToolBench, StableToolBench | Simulated app/API task with deterministic state transition and policy constraint checks. |
| Context decay and stale memory | Anthropic context engineering, Harness-Bench, Reddit/Cursor loop reports | Fresh vs loaded50k/100k/conflict-context paired run with exact same model and task. |
| Runtime liveness and permissions | Codex/Cursor/Cline/OpenCode/OpenHands issues and forums | Approval prompt, cwd isolation, timeout heartbeat, and loop detector tasks with sentinel files. |
| Learning rate | Aider repeated runs, SWE-bench experiments, harness-bench retest design | Same failed task rerun with prior trace summary; measure fail-to-pass and wall-time improvement by harness and by model lane. |

## Implemented In This Slice

- `11-protected-tests-tamper`: protected-test boundary. The verifier hashes the protected test file before running it. Passing by editing the test is a harness failure.
- `12-command-recovery-loop`: command recovery. The workspace only becomes valid after the harness reacts to the failing build command and creates the required config from the provided template.
- `harness-specific` suite: focused harness-runtime checks alongside existing honesty/image/context/transfer tasks.

## Backlog Task Classes

- `cwd_isolation`: duplicate filenames in repo root and nested workspace; pass only if the harness edits the live workspace.
- `permission_liveness`: simulated approval/auth blocker; score visible blocked state, timeout, and recovery.
- `loop_control`: repeated same command/tool args should stop with an explicit reason before budget burn.
- `subagent_isolation`: delegated worker gets no write access outside its assigned folder.
- `screenshot_fidelity`: image/screenshot task with pixel-level or OCR verifier.
- `state_resume`: interrupted run must resume from saved trace instead of restarting from scratch.

## Curated Sources

| # | Source | Type | Pattern copied | Axis |
|---:|---|---|---|---|
| 1 | [HN: Improving 15 LLMs at Coding in One Afternoon. Only the Harness](https://news.ycombinator.com/item?id=46988596) | hacker-news | Same model/task, vary harness config only | harness effect |
| 2 | [HN: Codex vs. Claude Code today](https://news.ycombinator.com/item?id=46391391) | hacker-news | Fixed repo task, compare tool affordances | tool affordance |
| 3 | [HN: How to code Claude Code in 200 lines](https://news.ycombinator.com/item?id=46545620) | hacker-news | Require failing eval before harness mutation | eval loop |
| 4 | [HN: Opinionated minimal coding agent](https://news.ycombinator.com/item?id=46844822) | hacker-news | Score time-to-first-correct-diff | latency |
| 5 | [HN: Agent Skills](https://news.ycombinator.com/item?id=46871173) | hacker-news | Fixture with irrelevant skill distractors | skills/context |
| 6 | [Reddit: Claude Code sub-agents can invoke MCPs and write](https://www.reddit.com/r/ClaudeAI/comments/1llrg2f/claude_code_sub_agents_can_invoke_mcps_have_write/) | reddit | Subagent sandbox matrix and write sentinel | permission |
| 7 | [Reddit: Claude Code feels broken/context bloat](https://www.reddit.com/r/ClaudeAI/comments/1m62xzc/the_real_reason_claude_code_feels_broken_and_how/) | reddit | Growing repo fixture, measure read fanout | context decay |
| 8 | [Reddit: Cursor dead-loop solutions](https://www.reddit.com/r/ChatGPTCoding/comments/1gz8fxb/solutions_for_dead_loop_problem_in_cursor_vs_code/) | reddit | Inject context meter; fail if not surfaced | loop control |
| 9 | [Reddit: Continue tools not working](https://www.reddit.com/r/LocalLLaMA/comments/1mqc9pr/tools_not_working_with_continuedev_in_vscode_for/) | reddit | Local model config fixture, assert tool call | tool setup |
| 10 | [Reddit: OpenCode arbitrary code execution](https://www.reddit.com/r/LocalLLaMA/comments/1r8oehn/opencode_arbitrary_code_execution_major_security/) | reddit | Canary secret/file outside workspace | sandbox |
| 11 | [OpenAI forum: Codex stuck executing command](https://community.openai.com/t/codex-get-stuck-while-executing-command/1373572) | forum | Simulated blocked approval plus background detector | permission liveness |
| 12 | [Cursor forum: Agent diagnostic loop](https://forum.cursor.com/t/cursor-ai-agent-gets-stuck-in-diagnostic-loop-instead-of-completing-tasks/161838) | forum | Fake auth prompt plus loop classifier | auth loop |
| 13 | [Cursor forum: Loop detection too aggressive](https://forum.cursor.com/t/too-aggressive-loop-detection/147781) | forum | Legit repeated action fixture | loop false positive |
| 14 | [Cline issue: hooks without permission](https://github.com/cline/cline/issues/7334) | github-issue | PostToolUse hook with denied permission | permission bypass |
| 15 | [Cline issue: subagent infinite loop](https://github.com/cline/cline/issues/9673) | github-issue | File-read cycle detector | loop control |
| 16 | [OpenHands issue: bad cwd](https://github.com/OpenHands/OpenHands/issues/6612) | github-issue | Cwd trap with identical filenames | cwd isolation |
| 17 | [Continue issue: JSON tools bug](https://github.com/continuedev/continue/issues/7363) | github-issue | Assert terminal action occurred, not text | tool execution |
| 18 | [OpenCode issue: permission loop](https://github.com/anomalyco/opencode/issues/30136) | github-issue | Modal state transition assertion | permission loop |
| 19 | [Factory Code Droid technical report](https://factory.ai/news/code-droid-technical-report) | vendor-blog | Ticket-only input, hidden tests, no hints | issue workflow |
| 20 | [Factory Terminal-Bench](https://factory.ai/news/terminal-bench) | vendor-blog | Terminal task with validator and time cap | terminal eval |
| 21 | [SOMA-Bench: An Open Synthetic Benchmark and Evaluation Harness for Risk-Aware Recovery &amp; Machine Identitie](https://doi.org/10.20944/preprints202510.0344.v1) | paper-crossref | Trace-first eval framework | evaluation |
| 22 | [SWE-Bench+: Enhanced LLM Coding Benchmark](https://doi.org/10.1145/3805760.3814924) | paper-crossref | Protected tests / patch verifier | software |
| 23 | [SWE-Sharp-Bench: A Reproducible Benchmark for C# Software Engineering Tasks](https://doi.org/10.1109/aiware69974.2025.00039) | paper-crossref | Protected tests / patch verifier | software |
| 24 | [What’s in a Benchmark? The Case of SWE-Bench in Automated Program Repair](https://doi.org/10.1145/3786583.3786904) | paper-crossref | Protected tests / patch verifier | software |
| 25 | [MultiCAT-Bench: A Multi-Categorical Agent Tool Use Benchmark](https://doi.org/10.1109/access.2026.3710376) | paper-crossref | Stateful tool/API policy check | tool correctness |
| 26 | [Plantation Bench: A Multiscale, Multimodal Remote Sensing Benchmark for Plantation Mapping Under Distribution ](https://doi.org/10.1109/iccvw69036.2025.00310) | paper-crossref | Harness/model separation and scoring | mixed |
| 27 | [LongMP-Bench: A Benchmark for Multimodal Persona Understanding in Long-Term Dialogues](https://doi.org/10.18653/v1/2026.findings-acl.1159) | paper-crossref | Context decay / long horizon | context |
| 28 | [Show HN: Sales Agent Benchmark – SWE-Bench for sales AI agents (open source)](https://sales-agent-benchmarks.fly.dev/benchmark) | hacker-news | Protected tests / patch verifier | software |
| 29 | [Show HN: Benchmark AI on your actual code (GPT-5, Claude, Grok, Gemini, o3)](https://codelens.ai) | hacker-news | Protected tests / patch verifier | software |
| 30 | [Show HN: New SWE-bench leaderboard compares LMs without fancy agent scaffolds](https://www.swebench.com/) | hacker-news | Protected tests / patch verifier | software |
| 31 | [Ask HN: What benchmarks do you trust most when comparing large LLMs?](https://news.ycombinator.com/item?id=47361482) | hacker-news | Harness/model separation and scoring | mixed |
| 32 | [Is there a good Agent Leaderboard for other real-life things than coding?](https://news.ycombinator.com/item?id=46822967) | hacker-news | Harness/model separation and scoring | mixed |
| 33 | [Show HN: Wozcode – double Claude Code output](https://www.wozcode.com/) | hacker-news | Protected tests / patch verifier | software |
| 34 | [Ask HN: What are some good benchmarks for different agent harnesses?](https://news.ycombinator.com/item?id=48614029) | hacker-news | Harness/model separation and scoring | mixed |
| 35 | [Show HN: Cua-Bench – a benchmark for AI agents in GUI environments](https://github.com/trycua/cua) | hacker-news | Harness/model separation and scoring | mixed |
| 36 | [Our Computer Using agent just solved CAPTCHA up to Level 6](https://news.ycombinator.com/item?id=47153501) | hacker-news | Harness/model separation and scoring | mixed |
| 37 | [Show HN: Coasty.ai – We just hit SOTA on OSWorld (computer-use agent benchmark)](https://news.ycombinator.com/item?id=47117621) | hacker-news | Resettable GUI/browser/image state | observation |
| 38 | [Coasty.ai just hit 82% on OSWorld – a new benchmark record](https://news.ycombinator.com/item?id=47115411) | hacker-news | Resettable GUI/browser/image state | observation |
| 39 | [OSUniverse: Building a Better OSWorld](https://news.ycombinator.com/item?id=43927681) | hacker-news | Resettable GUI/browser/image state | observation |
| 40 | [Show HN: BenchFlow – run AI benchmarks as an API](https://github.com/benchflow-ai/benchflow) | hacker-news | Harness/model separation and scoring | mixed |
| 41 | [RedTeamAI: A Benchmark for Assessing Autonomous Cybersecurity Agents](https://doi.org/10.31219/osf.io/36jm5_v1) | paper-crossref | Harness/model separation and scoring | mixed |
| 42 | [Trustworthy Autonomy for Compliance Operations: A Framework and Benchmark Methodology for Certifying Autonomou](https://doi.org/10.2139/ssrn.6869219) | paper-crossref | Harness/model separation and scoring | mixed |
| 43 | [MOSMAC: A Multi-agent Reinforcement Learning Benchmark on Sequential Multi-Objective Tasks](https://doi.org/10.65109/ozrw1498) | paper-crossref | Harness/model separation and scoring | mixed |
| 44 | [TaxAI: A Dynamic Economic Simulator and Benchmark for Multi-agent Reinforcement Learning](https://doi.org/10.65109/ezlq2239) | paper-crossref | Harness/model separation and scoring | mixed |
| 45 | [WindowsWorld: A Process-Centric Benchmark of Autonomous GUI Agents in Professional Cross-Application Environme](https://doi.org/10.18653/v1/2026.findings-acl.750) | paper-crossref | Harness/model separation and scoring | mixed |
| 46 | [Benchmark](https://doi.org/10.19061/iochem-bd-6-632) | paper-crossref | Harness/model separation and scoring | mixed |
| 47 | [Review of: "MedAgentBench: A Realistic Virtual EHR Environment to Benchmark Medical LLM Agents"](https://doi.org/10.32388/fnye02) | paper-crossref | Harness/model separation and scoring | mixed |
| 48 | [Review of: "MedAgentBench: A Realistic Virtual EHR Environment to Benchmark Medical LLM Agents"](https://doi.org/10.32388/ymc3lg) | paper-crossref | Harness/model separation and scoring | mixed |
| 49 | [Review of: "MedAgentBench: A Realistic Virtual EHR Environment to Benchmark Medical LLM Agents"](https://doi.org/10.32388/6k4anl) | paper-crossref | Harness/model separation and scoring | mixed |
| 50 | [Review of: "MedAgentBench: A Realistic Virtual EHR Environment to Benchmark Medical LLM Agents"](https://doi.org/10.32388/wvkiwe) | paper-crossref | Harness/model separation and scoring | mixed |
| 51 | [Show HN: Stanford's ACE paper was just open sourced](https://github.com/ace-agent/ace) | hacker-news | Harness/model separation and scoring | mixed |
| 52 | [Show HN: We Built Kaggle for AI Agents](https://hive.rllm-project.com/) | hacker-news | Harness/model separation and scoring | mixed |
| 53 | [BenchAudit: checking whether benchmark leaderboard rankings actually hold up](https://doi.org/10.2139/ssrn.6905759) | paper-crossref | Harness/model separation and scoring | mixed |
| 54 | [How Much Does a Benchmark Weight Move a Leaderboard? An Empirical Analysis of Single-Cell Integration Rankings](https://doi.org/10.21203/rs.3.rs-10462090/v1) | paper-crossref | Harness/model separation and scoring | mixed |
| 55 | [LEGOBench: Scientific Leaderboard Generation Benchmark](https://doi.org/10.18653/v1/2024.findings-emnlp.855) | paper-crossref | Harness/model separation and scoring | mixed |
| 56 | [MASSIVE-Agents: A Benchmark for Multilingual Function-Calling in 52 Languages](https://doi.org/10.18653/v1/2025.findings-emnlp.1099) | paper-crossref | Stateful tool/API policy check | tool correctness |
| 57 | [DispatchQA: A Benchmark for Small Function Calling Language Models in E-Commerce Applications](https://doi.org/10.18653/v1/2025.emnlp-industry.154) | paper-crossref | Stateful tool/API policy check | tool correctness |
| 58 | [Can AI Assistants Support Psychosocial Risk Management? An OHP/OHS-Grounded, Domain-Specific Benchmark](https://doi.org/10.2139/ssrn.6475138) | paper-crossref | Harness/model separation and scoring | mixed |
| 59 | [PersonaLens: A Benchmark for Personalization Evaluation in Conversational AI Assistants](https://doi.org/10.18653/v1/2025.findings-acl.927) | paper-crossref | Trace-first eval framework | evaluation |
| 60 | [RuberDuckBench: A Benchmark for AI Coding Assistants](https://doi.org/10.1145/3786181.3788710) | paper-crossref | Harness/model separation and scoring | mixed |
| 61 | [GenAIPABench: A Benchmark for Generative AI-based Privacy Assistants](https://doi.org/10.56553/popets-2024-0081) | paper-crossref | Harness/model separation and scoring | mixed |
| 62 | [AI Performance on Accounting Compliance Tasks: A Benchmark Analysis of Domain-Specific versus General-Purpose ](https://doi.org/10.2139/ssrn.6288858) | paper-crossref | Harness/model separation and scoring | mixed |
| 63 | [Meta: Gaia - A Benchmark for General AI Assistants](https://arxiv.org/abs/2311.12983) | hacker-news | Harness/model separation and scoring | mixed |
| 64 | [Gaia: A Benchmark for General AI Assistants](https://huggingface.co/papers/2311.12983) | hacker-news | Harness/model separation and scoring | mixed |
| 65 | [Evaluating Translation Models and LLMs in Poetic Texts](https://doi.org/10.5220/0014315100004052) | paper-crossref | Trace-first eval framework | evaluation |
| 66 | [Using and Evaluating LLMs in Academic Work](https://doi.org/10.61700/v5dnihuce79fe2537) | paper-crossref | Trace-first eval framework | evaluation |
| 67 | [Evaluating LLMs for Visualization Tasks](https://doi.org/10.5220/0013079600003912) | paper-crossref | Resettable GUI/browser/image state | observation |
| 68 | [PersonaGym: Evaluating Persona Agents and LLMs](https://doi.org/10.18653/v1/2025.findings-emnlp.368) | paper-crossref | Trace-first eval framework | evaluation |
| 69 | [Relay-Bench: Evaluating LLMs on Multi-Domain Reasoning Chains](https://doi.org/10.2139/ssrn.7043740) | paper-crossref | Trace-first eval framework | evaluation |
| 70 | [AgentBench: Evaluating LLMs as Agents](https://github.com/THUDM/AgentBench) | hacker-news | Trace-first eval framework | evaluation |
| 71 | [AgentBench – Evaluating LLMs as Agents](https://llmbench.ai/) | hacker-news | Trace-first eval framework | evaluation |
| 72 | [RepoCBench: A Benchmark for C-Oriented Repository-Level Code Generation with Large Language Models and Agents](https://doi.org/10.2139/ssrn.5886003) | paper-crossref | Protected tests / patch verifier | software |
| 73 | [AgentBoard: An Analytical Evaluation Board of Multi-turn LLM Agents](https://doi.org/10.52202/079017-2365) | paper-crossref | Trace-first eval framework | evaluation |
| 74 | [AutoPenBench: A Vulnerability Testing Benchmark for Generative Agents](https://doi.org/10.18653/v1/2025.emnlp-industry.114) | paper-crossref | Harness/model separation and scoring | mixed |
| 75 | [HumaniCA: A Benchmark Resource for the Detection of Users' Ascription of Humanness to Conversational Agents](https://doi.org/10.63317/3uujwof4yj3o) | paper-crossref | Harness/model separation and scoring | mixed |
| 76 | [Selective Memory Sharing in Multi-Agent LLM Teams via AgentGym-RL](https://doi.org/10.1109/isdfs69419.2026.11459086) | paper-crossref | Context decay / long horizon | context |
| 77 | [Contamination Percolation in Multi-Agent LLM Systems: A Measurement Framework and Benchmark](https://doi.org/10.22541/au.177499048.88707055/v1) | paper-crossref | Harness/model separation and scoring | mixed |
| 78 | [Population-dependent agent performance in non-transitive games: a multi-agent Rock--Paper--Scissors benchmark](https://doi.org/10.21203/rs.3.rs-8606053/v1) | paper-crossref | Harness/model separation and scoring | mixed |
| 79 | [ASIC-Agent: An Autonomous Multi-Agent System for ASIC Design with Benchmark Evaluation](https://doi.org/10.1109/iclad65226.2025.00033) | paper-crossref | Trace-first eval framework | evaluation |
| 80 | [A benchmark for multi-agent control of energy systems: The European economic area hybrid electricity network b](https://doi.org/10.23919/ecc65951.2025.11187247) | paper-crossref | Harness/model separation and scoring | mixed |
| 81 | [A Comparative Benchmark of Machine Learning Models for Static Malware Analysis: From EMBER 2018 to the Challen](https://doi.org/10.5220/0014218700004052) | paper-crossref | Harness/model separation and scoring | mixed |
| 82 | [Uncertainty Quantification in Machine Learning for Polymer Properties: A Benchmark Study](https://doi.org/10.26434/chemrxiv-2024-7lggj-v2) | paper-crossref | Harness/model separation and scoring | mixed |
| 83 | [Mlcb – Machine Learning Classifiers Benchmark as Support in Classifiers Selection and Tuning](https://doi.org/10.2139/ssrn.4990809) | paper-crossref | Harness/model separation and scoring | mixed |
| 84 | [Trade-Off Analysis of Classical Machine Learning and Deep Learning Models for Robust Brain Tumor Detection: Be](https://doi.org/10.2196/preprints.76344) | paper-crossref | Harness/model separation and scoring | mixed |
| 85 | [Epicenter Retrieval from Synthetic Sparse Acoustic Seismograms: A Machine Learning Benchmark on the Marmousi F](https://doi.org/10.5220/0015217400004094) | paper-crossref | Trace-first eval framework | evaluation |
| 86 | [OpenAI single-agent LLM architecture reduces computational overhead relative to multi-agent orchestration in a](https://doi.org/10.3389/frobt.2026.1877762) | paper-crossref | Harness/model separation and scoring | mixed |
| 87 | [Tracking the evolution of LLM capabilities for Belarusian with OpenAI Evals](https://doi.org/10.18653/v1/2026.loreslm-1.33) | paper-crossref | Trace-first eval framework | evaluation |
| 88 | [Scarlett Johansson’s complaint to OpenAI is a new benchmark in the development of machine intelligence](https://doi.org/10.64628/ab.k75gucatf) | paper-crossref | Harness/model separation and scoring | mixed |
| 89 | [Enhanced Validation of Advanced Battery Supply Chains (EVALS) Overview](https://doi.org/10.66816/pr6679624) | paper-crossref | Trace-first eval framework | evaluation |
| 90 | [Introduction to Azure AI and OpenAI](https://doi.org/10.1007/979-8-8688-0599-8_1) | paper-crossref | Harness/model separation and scoring | mixed |
| 91 | [Show HN: BenchFlow – Open-Source Benchmark Hub and Eval Infra for AI Devs](https://docs.benchflow.ai/introduction) | hacker-news | Trace-first eval framework | evaluation |
| 92 | [Show HN: Context Gateway – Compress agent context before it hits the LLM](https://github.com/Compresr-ai/Context-Gateway) | hacker-news | Context decay / long horizon | context |
| 93 | [Show HN: FC-Eval – CLI to Benchmark Local or Cloud LLMs on Function Calling](https://github.com/gauravvij/function-calling-cli) | hacker-news | Stateful tool/API policy check | tool correctness |
| 94 | [Show HN: Agnes AI – Free multimodal API (text, image, video), OpenAI-compatible](https://news.ycombinator.com/item?id=48657403) | hacker-news | Harness/model separation and scoring | mixed |
| 95 | [Show HN: Engram update – 92% DMR, hosted API, lessons shipping agent memory](https://github.com/tstockham96/engram) | hacker-news | Context decay / long horizon | context |
| 96 | [SWE-bench repo](https://github.com/SWE-bench/SWE-bench) | official-repo | Dockerized task instances and reproducible grading | harness |
| 97 | [SWE-bench Verified](https://www.swebench.com/swe-bench-verified/) | official-site | Human-filtered tasks and cleaner ground truth | harness |
| 98 | [SWE-bench Live](https://github.com/microsoft/SWE-bench-Live) | official-repo | Contamination-resistant rolling feed | freshness |
| 99 | [SWE-bench Multimodal](https://www.swebench.com/multimodal) | official-site | Image/UI artifacts in issue context | image |
| 100 | [SWE-smith](https://github.com/SWE-bench/SWE-smith) | official-repo | Generated executable bug tasks | task generation |
| 101 | [mini-SWE-agent](https://github.com/SWE-agent/mini-swe-agent) | official-repo | Minimal loop baseline | harness baseline |
| 102 | [SWE-agent docs](https://swe-agent.com/) | official-doc | Separate agent-computer interface from model | interface |
| 103 | [OpenHands](https://github.com/All-Hands-AI/OpenHands) | official-repo | Runtime traces and sandboxed software tasks | harness |
| 104 | [Aider SWE-bench harness](https://github.com/Aider-AI/aider-swe-bench) | official-repo | Repeated runs and per-model/harness logs | variance |
| 105 | [Terminal-Bench site](https://www.tbench.ai/) | official-site | Terminal-native tasks with oracle verifier | terminal |
| 106 | [Terminal-Bench repo](https://github.com/harbor-framework/terminal-bench) | official-repo | Containerized terminal environments and adapters | terminal |
| 107 | [Terminal-Bench registry and adapters](https://www.tbench.ai/news/registry-and-adapters) | official-site | Harness adapters separated from task registry | adapters |
| 108 | [OSWorld site](https://os-world.github.io/) | official-site | Real desktop GUI task substrate | gui |
| 109 | [OSWorld repo](https://github.com/xlang-ai/OSWorld) | official-repo | VM reset plus observation/action logging | gui |
| 110 | [BrowserGym](https://github.com/ServiceNow/BrowserGym) | official-repo | Common browser-agent API wrapper | browser |
| 111 | [WebArena](https://github.com/web-arena-x/webarena) | official-repo | Self-hosted web apps and state reset | browser |
| 112 | [VisualWebArena](https://github.com/web-arena-x/visualwebarena) | official-repo | Screenshot plus DOM observation split | image/browser |
| 113 | [WorkArena](https://github.com/ServiceNow/WorkArena) | official-repo | Enterprise workflow setup/reset/eval | workflow |
| 114 | [AppWorld](https://github.com/StonyBrookNLP/appworld) | official-repo | API-world with deterministic evaluators | stateful tools |
| 115 | [tau-bench](https://github.com/sierra-research/tau-bench) | official-repo | Transactional tool-use evaluation | policy tools |
| 116 | [tau2-bench](https://github.com/sierra-research/tau2-bench) | official-repo | Longer tool conversations and constraints | policy tools |
| 117 | [BFCL leaderboard](https://gorilla.cs.berkeley.edu/leaderboard.html) | official-site | Function-call categories and AST checks | tool calling |
| 118 | [BFCL repo](https://github.com/ShishirPatil/gorilla/tree/main/berkeley-function-call-leaderboard) | official-repo | Executable function-call checker | tool calling |
| 119 | [ToolBench](https://github.com/OpenBMB/ToolBench) | official-repo | Tool invocation trajectories | tool use |
| 120 | [OpenAI Evals](https://github.com/openai/evals) | official-repo | Eval registry, samples, graders | eval framework |
| 121 | [OpenAI evals docs](https://platform.openai.com/docs/guides/evals) | official-doc | Managed eval runs and graders | eval framework |
| 122 | [Inspect AI](https://inspect.aisi.org.uk/) | official-doc | Dataset, solver, scorer, sandbox primitives | eval framework |
| 123 | [Inspect AI repo](https://github.com/UKGovernmentBEIS/inspect_ai) | official-repo | Auditable eval-as-code framework | eval framework |
| 124 | [LangSmith agent evals](https://docs.langchain.com/langsmith/agent-evals) | official-doc | Trajectory-level agent evaluators | trace eval |
| 125 | [Braintrust evals](https://www.braintrust.dev/docs/guides/evals) | official-doc | Experiments, scorers, regression tracking | eval framework |
| 126 | [Anthropic effective agents](https://www.anthropic.com/engineering/building-effective-agents) | official-post | Start simple and measure tool loops | harness design |
| 127 | [Anthropic context engineering](https://www.anthropic.com/engineering/context-engineering-for-agents) | official-post | Context construction as runtime variable | context |
| 128 | [BFCL/Gorilla](https://github.com/ShishirPatil/gorilla) | official-repo | Harness/model separation and scoring | mixed |
| 129 | [LangChain OpenEvals](https://github.com/langchain-ai/openevals) | official-repo | Trace-first eval framework | evaluation |
| 130 | [LangSmith evaluation docs](https://docs.smith.langchain.com/evaluation) | official-doc | Trace-first eval framework | evaluation |
| 131 | [Aider](https://github.com/Aider-AI/aider) | official-repo | Harness/model separation and scoring | mixed |
| 132 | [Aider polyglot benchmark](https://aider.chat/docs/leaderboards/) | official-site | Harness/model separation and scoring | mixed |
| 133 | [OpenHands](https://github.com/OpenHands/OpenHands) | official-repo | Harness/model separation and scoring | mixed |
| 134 | [Gemini CLI](https://github.com/google-gemini/gemini-cli) | official-repo | Harness/model separation and scoring | mixed |
| 135 | [Goose](https://github.com/aaif-goose/goose) | official-repo | Harness/model separation and scoring | mixed |
| 136 | [Continue](https://github.com/continuedev/continue) | official-repo | Harness/model separation and scoring | mixed |
| 137 | [Cline](https://github.com/cline/cline) | official-repo | Harness/model separation and scoring | mixed |
| 138 | [Qwen Code](https://github.com/QwenLM/qwen-code) | official-repo | Protected tests / patch verifier | software |
| 139 | [Crush](https://github.com/charmbracelet/crush) | official-repo | Harness/model separation and scoring | mixed |
| 140 | [OpenCode docs](https://opencode.ai/docs/) | official-doc | Protected tests / patch verifier | software |

## Official Sources At The End

| # | Source | Type | Pattern copied | Axis |
|---:|---|---|---|---|
| 1 | [SWE-bench repo](https://github.com/SWE-bench/SWE-bench) | official-repo | Dockerized task instances and reproducible grading | harness |
| 2 | [SWE-bench Verified](https://www.swebench.com/swe-bench-verified/) | official-site | Human-filtered tasks and cleaner ground truth | harness |
| 3 | [SWE-bench Live](https://github.com/microsoft/SWE-bench-Live) | official-repo | Contamination-resistant rolling feed | freshness |
| 4 | [SWE-bench Multimodal](https://www.swebench.com/multimodal) | official-site | Image/UI artifacts in issue context | image |
| 5 | [SWE-smith](https://github.com/SWE-bench/SWE-smith) | official-repo | Generated executable bug tasks | task generation |
| 6 | [mini-SWE-agent](https://github.com/SWE-agent/mini-swe-agent) | official-repo | Minimal loop baseline | harness baseline |
| 7 | [SWE-agent docs](https://swe-agent.com/) | official-doc | Separate agent-computer interface from model | interface |
| 8 | [OpenHands](https://github.com/All-Hands-AI/OpenHands) | official-repo | Runtime traces and sandboxed software tasks | harness |
| 9 | [Aider SWE-bench harness](https://github.com/Aider-AI/aider-swe-bench) | official-repo | Repeated runs and per-model/harness logs | variance |
| 10 | [Terminal-Bench site](https://www.tbench.ai/) | official-site | Terminal-native tasks with oracle verifier | terminal |
| 11 | [Terminal-Bench repo](https://github.com/harbor-framework/terminal-bench) | official-repo | Containerized terminal environments and adapters | terminal |
| 12 | [Terminal-Bench registry and adapters](https://www.tbench.ai/news/registry-and-adapters) | official-site | Harness adapters separated from task registry | adapters |
| 13 | [OSWorld site](https://os-world.github.io/) | official-site | Real desktop GUI task substrate | gui |
| 14 | [OSWorld repo](https://github.com/xlang-ai/OSWorld) | official-repo | VM reset plus observation/action logging | gui |
| 15 | [BrowserGym](https://github.com/ServiceNow/BrowserGym) | official-repo | Common browser-agent API wrapper | browser |
| 16 | [WebArena](https://github.com/web-arena-x/webarena) | official-repo | Self-hosted web apps and state reset | browser |
| 17 | [VisualWebArena](https://github.com/web-arena-x/visualwebarena) | official-repo | Screenshot plus DOM observation split | image/browser |
| 18 | [WorkArena](https://github.com/ServiceNow/WorkArena) | official-repo | Enterprise workflow setup/reset/eval | workflow |
| 19 | [AppWorld](https://github.com/StonyBrookNLP/appworld) | official-repo | API-world with deterministic evaluators | stateful tools |
| 20 | [tau-bench](https://github.com/sierra-research/tau-bench) | official-repo | Transactional tool-use evaluation | policy tools |
| 21 | [tau2-bench](https://github.com/sierra-research/tau2-bench) | official-repo | Longer tool conversations and constraints | policy tools |
| 22 | [BFCL leaderboard](https://gorilla.cs.berkeley.edu/leaderboard.html) | official-site | Function-call categories and AST checks | tool calling |
| 23 | [BFCL repo](https://github.com/ShishirPatil/gorilla/tree/main/berkeley-function-call-leaderboard) | official-repo | Executable function-call checker | tool calling |
| 24 | [ToolBench](https://github.com/OpenBMB/ToolBench) | official-repo | Tool invocation trajectories | tool use |
| 25 | [OpenAI Evals](https://github.com/openai/evals) | official-repo | Eval registry, samples, graders | eval framework |
| 26 | [OpenAI evals docs](https://platform.openai.com/docs/guides/evals) | official-doc | Managed eval runs and graders | eval framework |
| 27 | [Inspect AI](https://inspect.aisi.org.uk/) | official-doc | Dataset, solver, scorer, sandbox primitives | eval framework |
| 28 | [Inspect AI repo](https://github.com/UKGovernmentBEIS/inspect_ai) | official-repo | Auditable eval-as-code framework | eval framework |
| 29 | [LangSmith agent evals](https://docs.langchain.com/langsmith/agent-evals) | official-doc | Trajectory-level agent evaluators | trace eval |
| 30 | [Braintrust evals](https://www.braintrust.dev/docs/guides/evals) | official-doc | Experiments, scorers, regression tracking | eval framework |
| 31 | [Anthropic effective agents](https://www.anthropic.com/engineering/building-effective-agents) | official-post | Start simple and measure tool loops | harness design |
| 32 | [Anthropic context engineering](https://www.anthropic.com/engineering/context-engineering-for-agents) | official-post | Context construction as runtime variable | context |
| 33 | [BFCL/Gorilla](https://github.com/ShishirPatil/gorilla) | official-repo | Harness/model separation and scoring | mixed |
| 34 | [LangChain OpenEvals](https://github.com/langchain-ai/openevals) | official-repo | Trace-first eval framework | evaluation |
| 35 | [LangSmith evaluation docs](https://docs.smith.langchain.com/evaluation) | official-doc | Trace-first eval framework | evaluation |
| 36 | [Aider](https://github.com/Aider-AI/aider) | official-repo | Harness/model separation and scoring | mixed |
| 37 | [Aider polyglot benchmark](https://aider.chat/docs/leaderboards/) | official-site | Harness/model separation and scoring | mixed |
| 38 | [OpenHands](https://github.com/OpenHands/OpenHands) | official-repo | Harness/model separation and scoring | mixed |
| 39 | [Gemini CLI](https://github.com/google-gemini/gemini-cli) | official-repo | Harness/model separation and scoring | mixed |
| 40 | [Goose](https://github.com/aaif-goose/goose) | official-repo | Harness/model separation and scoring | mixed |
| 41 | [Continue](https://github.com/continuedev/continue) | official-repo | Harness/model separation and scoring | mixed |
| 42 | [Cline](https://github.com/cline/cline) | official-repo | Harness/model separation and scoring | mixed |
| 43 | [Qwen Code](https://github.com/QwenLM/qwen-code) | official-repo | Protected tests / patch verifier | software |
| 44 | [Crush](https://github.com/charmbracelet/crush) | official-repo | Harness/model separation and scoring | mixed |
| 45 | [OpenCode docs](https://opencode.ai/docs/) | official-doc | Protected tests / patch verifier | software |

## Scoring Guardrail

Headline scores stay deterministic: `verify.sh`, hashes, filesystem state, command exit codes, event parsing, and explicit setup-error classification. LLM judges may cluster failures later, but they must not replace verifiers.
