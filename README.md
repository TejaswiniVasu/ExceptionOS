# ExceptionOS

[Open the investigation](https://tejaswinivasu.github.io/ExceptionOS/) · [BrokerDesk](https://exceptionos-brokerdesk-tv.pages.dev/) · [VerifyLedger](https://exceptionos-verifyledger-tv.pages.dev/)

**Start with How it works.** Compare two financial years, approve a procedure for matching replacements, then try to reuse it when the dates agree but the amounts conflict. The guided flow runs without a key.

## Public and local editions

The coordinator runs on GitHub Pages. BrokerDesk and VerifyLedger each run on an independent Cloudflare Pages origin. Optional network chat is configured for openai/gpt-oss-120b and requires your own Groq key. Chat sends messages and tool results to the chosen provider. For private use choose the local edition. Use synthetic inputs only.

Run npm run public to rebuild docs. Set BROKER_URL and VERIFY_URL to the HTTPS bases of independently deployed partners without trailing slashes to publish a split-origin configuration. Headers for Cloudflare Pages are included.

A local, three-origin demonstration of investigating revenue discrepancies in commercial insurance. All companies, evidence, decisions and policies are fictional. This is a workflow prototype, not an underwriting system.

## Start

In the prepared Windows workspace double-click **Start ExceptionOS.cmd** or run **npm start**. Leave the server running. It binds exclusively to 127.0.0.1 and rebuilds dist on startup.

- [ExceptionOS](http://127.0.0.1:4870/) for supervisors
- [BrokerDesk](http://127.0.0.1:4871/) for application declarations
- [VerifyLedger](http://127.0.0.1:4872/) for original and replacement statements

On a fresh installation use Node 24 and Chrome. Run these commands in PowerShell inside the extracted folder.

~~~powershell
npm ci --ignore-scripts --no-audit --no-fund
./setup-model.ps1
npm start
~~~

The setup script downloads the [Qwen2.5 0.5B Instruct Q4_K_M GGUF](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF) and checks the expected SHA-256. The local copy and dependencies are deliberately excluded from the source archive. The app uses node-llama-cpp in CPU mode with a prebuilt binary. No API key, subscription, cloud request or credit is needed for the default route. First load takes longer. Do not enter a provider key in the upstream runtime settings.

## Try the three cases

1. Open ExceptionOS. Choose Investigate case, then Investigate. Try declining once. Allow the read to compare the ₹50 lakh declaration with the ₹55 lakh statement. They cover different financial years. Click Draft with Qwen for a suggested next step.
2. Choose Request clarification, select a language and allow the read. The simulated response provides a verified replacement for FY 2025–26. Approve the discrepancy resolution and record the decision.
3. Choose Review proposed procedure, then Approve procedure. This activates the reviewed REV-PERIOD-001 template for 30 days. It never grants insurance or approves future cases.
4. Return to Investigation and choose 02 Reuse. Investigate EX-1043. With permission the active procedure now retrieves the matching replacement without a second request. Inspect the event trail. Sign-off is still manual.
5. Choose 03 Challenge. Both records cover the same year, so a ₹5 lakh difference remains unexplained. The app blocks resolution. Escalate or inspect the hypothetical evidence controls. Settings can simulate a partner outage and reset the local workspace.
6. Use Replay lab to play events or import an exported JSON trace. Imported traces do not change cases. Print report opens the system print dialog for printing or saving as PDF. Analytics runs a deterministic 60-case benchmark, not an estimate of model accuracy.

## Two execution paths

The guided investigation uses the official ActionBridgeClient to request real reads over cross-origin frames after consent. It transmits only the case reference as a business argument. The partner action allowlist is tied to the coordinator origin. The example data is public synthetic content generated from a shared scenario definition. All three origins use one local Node process. No outside organization or customer is contacted.

Ask network runs the upstream browser engine. Select a sample prompt and press Send. Ask BrokerDesk for application EX-1042 and approve the consent card. Ask VerifyLedger for statement EX-1042. Try the policy, comparison, learning and quality prompts. Each website owns a manifest, network JSON, local action module and bridge. The official Developer panel provides a detailed trace. Network shows a per-tab summary.

The same-origin /v1/chat/completions adapter uses live CPU inference and structured grammar. Explicit intents narrow the permitted tools, sometimes to one. Other questions use model selection from allowed local tools. The adapter renders observed evidence from tool results directly to avoid hallucinating currency, dates or amounts. Draft with Qwen chooses among bounded next-step suggestions. No model output may write a case. Learning means activating a reviewed procedural template, not retraining a model or executing generated code.

Supervisor identity is simulated. The app stores workflow history in this browser's localStorage. It does not offer authentication, tamper-proof logging, arbitrary document ingestion, external messaging or a persistent institutional database. Clarification drafts and the read-only Case conversation support English, Hindi, Kannada, Tamil, Telugu, Marathi and Bengali. After investigating a case, open Ask network. Local Qwen classifies questions with the previous question for context. Explicit keywords take precedence. Translated templates use the selected case evidence for comparison, year, amount and next-step answers. The static build offers a keyword guide and an optional separate network assistant with model-dependent language support. Native scripts work best. Use the language selector for ambiguous Hindi and Marathi or transliterated text. Chat history stays in memory until reload. Never enter actual personal or business information.

## Architecture and optional peer inspection

![ExceptionOS architecture](verification/exceptionos_architecture.png)

On the hosted coordinator, expand **Cross-team check** and choose **Allow one inspection**. [Agent Customs](https://montbaga.github.io/agent-customs/), a peer listed on the [Connections Map](https://worldwideagenticweb.org/connections-map/), runs inspect_agent_network through the read-only browser action bridge. This button sends the fixed public network URL and deep=false. No case details, chat or key are included. Optional Groq chat is a separate flow.

[Live inspection](verification/peer.png) returned CLEARED with 16/16 peer checks. This report cannot approve a case. It is separate from Stage 1 and does not establish that the organizer has indexed this connection. Run node peer-test.mjs to repeat the consent and outage tests against the public site. Run node diagram.mjs to regenerate the diagram. Both use Chrome.

## Verification

Run npm test for rule tests. With the three sites running, use npm run smoke, node live.js and node partners.js for Chrome checks. The last two exercise live inference. The HTML and generated bundles in dist are loopback-specific. The public build lives in docs. Verification files under verification/site*.txt describe the local edition.

The unmodified browser runtime and bridge shell in vendor come from [Cognizant agentic-web commit c108374](https://github.com/cognizant-ai-labs/agentic-web/tree/c1083748806d7c1d84fea06e85142630c39f73cb/examples/guesthouse_agentified), with Apache 2.0 notices in vendor/runtime. Manrope and Lucide notices are copied to each generated site. The official checker is in the upstream conformance folder. With that repository available, use the following for each port from 4870 to 4872.

~~~powershell
node ../../work/reference/conformance/check_site.mjs http://127.0.0.1:4870/ --local-site
~~~

Local HTTP is permitted for testing with a warning. A local pass does not establish public eligibility.



## Run evidence

[Public hub](verification/public.txt) · [BrokerDesk](verification/publicbrokerdesk.txt) · [VerifyLedger](verification/publicverifyledger.txt) · [Local model](verification/site0.txt)

All three public origins passed Stage 1 on build d413f85. The checker combined scripted interactions with one real Groq GPT-OSS-120B request per site. Each returned HTTP 200 and passed P2. The three local reports include the P2 real-model check. The guided workflow was separately exercised in Chrome from EX-1042 through escalation of EX-1044.

![Two reporting periods in ExceptionOS](verification/comparison.png)

If a partner manifest cannot be reached, the hosted guided demo uses its bundled GitHub Pages copy of the synthetic evidence. Look for “Demo mirror” in the network status and evidence history. These reads share the hub origin and do not demonstrate cross-origin execution. The network definitions still target the independent sites.

