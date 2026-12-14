// The catalogue: tracks, courses, books and cover art. Shared by server and client.
// A new lecture = one BOOKS entry + content/lectures/<id>.html + public/lectures/<id>.js.

/* Everything is a course. Each module is a book whose `track` is the course key.
   `lessons` and `credit` are only set for courses that follow an outside syllabus. */
const mod = (no, title, short) => ({ no, title, short, lessons: [] });
const COURSES = [
  { key: 'af', name: 'AI Fundamentals', hash: 'ai-fundamentals', code: 'AF',
    blurb: 'How AI and large language models work, and how to build, ship and judge AI features: 18 modules from tokens to blast radius.',
    credit: { name: 'Kirupa Chinnathambi', title: 'AI Fundamentals', url: 'https://www.kirupa.com/ai_fundamentals/index.htm', base: 'https://www.kirupa.com/ai_fundamentals/' },
    parts: [{"name":"Understand AI","modules":[{"no":1,"title":"How LLMs work","short":"Start here: what AI is, its history, and how a large language model turns your message into a reply","lessons":[[1,"Introduction to AI Fundamentals","introduction_to_ai_fundamentals"],[2,"What Exactly Is AI?","what_is_ai"],[3,"A Brief History of AI","history_of_ai"],[4,"AI Glossary","ai_glossary"],[5,"What Exactly Is an LLM?","what_is_an_llm"],[6,"The Anatomy of a Chat Request","anatomy_of_a_chat_request"],[7,"What Is Tokenization?","what_is_tokenization"],[8,"Tokens and How They Set Your Bill","tokens_and_your_bill"],[9,"Context Window Limits","context_window_limits"],[10,"Why AI Makes Things Up","why_ai_makes_things_up"],[11,"How a Base Model Becomes an Assistant","how_llms_are_post_trained"],[12,"What Does It Mean for AI to Reason?","what_ai_reasoning_means"]]},{"no":2,"title":"Machine learning foundations","short":"How models learn from data: regression, overfitting, metrics, trees, clustering, reinforcement learning and neural networks","lessons":[[13,"How Does Machine Learning Work?","how_machine_learning_works"],[14,"Linear and Logistic Regression","linear_and_logistic_regression"],[15,"Overfitting, Underfitting, and Generalization","overfitting_and_underfitting"],[16,"Measuring a Classifier: Confusion Matrix, F1, and ROC","classification_metrics"],[17,"Decision Trees, Random Forests, and Gradient Boosting","decision_trees_and_random_forests"],[18,"Clustering and Dimensionality Reduction","clustering_and_dimensionality_reduction"],[19,"What Is Reinforcement Learning?","reinforcement_learning"],[20,"What Is a Neural Network?","what_is_a_neural_network"],[21,"How Neural Networks Learn","how_neural_networks_learn"]]},{"no":3,"title":"Inside the model","short":"Tensors, attention, the KV cache, mixture of experts, training compute and scaling laws","lessons":[[22,"What Is a Tensor?","what_is_a_tensor"],[23,"How Transformers and Attention Work","how_transformers_work"],[24,"The KV Cache: Why Long Chats Eat Memory","the_kv_cache"],[25,"Types of AI Models: Dense, Mixture of Experts, and More","types_of_ai_models"],[26,"Why Training Takes a Data Center","data_centers_and_training"],[27,"Scaling Laws and the Data Behind LLMs","scaling_laws_and_training_data"]]},{"no":4,"title":"Images, sound and generative models","short":"How AI sees, draws, hears and speaks, and the families of generative models","lessons":[[28,"How AI Understands Images","how_ai_understands_images"],[29,"How AI Generates Images and Video","how_ai_generates_images_and_video"],[30,"Generative Models: Autoregressive, VAEs, GANs, and Diffusion","generative_model_families"],[31,"How AI Hears and Speaks","how_ai_hears_and_speaks"],[32,"World Models and Robots","world_models_and_robots"]]},{"no":5,"title":"The model landscape","short":"Open models, Hugging Face, running locally, small vs large, distillation, benchmarks and slop","lessons":[[33,"What Does Open Mean in Open AI Models?","what_open_means_in_ai_models"],[34,"What Is Hugging Face?","what_is_hugging_face"],[35,"Running AI Models Locally","running_models_locally"],[36,"Small vs. Large Model Trade-offs","small_vs_large_models"],[37,"Model Distillation: Big Models Teaching Small Ones","model_distillation"],[38,"How to Read AI Benchmarks","reading_ai_benchmarks"],[39,"What Is AI Slop?","what_is_ai_slop"],[40,"What Is the Riemann Hypothesis?","riemann_hypothesis"]]}]},{"name":"Build with AI","modules":[{"no":6,"title":"Talking to a model","short":"Prompts, system prompts, sampling, structured outputs, tool calling and fine-tuning","lessons":[[41,"Prompting Basics: Instructions, Examples, and Few-Shot","prompting_basics"],[42,"System Prompts vs. User Prompts","system_prompts_vs_user_prompts"],[43,"Temperature for Predictable Output","temperature_predictable_output"],[44,"Top-K, Top-P, and Min-P Sampling","top_k_top_p_min_p"],[45,"Structured Outputs with JSON Schemas","structured_outputs_json_schema"],[46,"Tool Calling","tool_calling"],[47,"Prompting vs. Fine-Tuning: When Each Wins","prompting_vs_fine_tuning"]]},{"no":7,"title":"Retrieval-augmented generation","short":"RAG, embeddings, vector databases, chunking, hybrid search, filters and reranking","lessons":[[48,"What Is RAG?","what_is_rag"],[49,"Embeddings","embeddings"],[50,"Vector Databases","vector_databases"],[51,"Chunk Size and Chunk Overlap","chunk_size_and_overlap"],[52,"Hybrid Search (Keyword + Vector)","hybrid_search"],[53,"Metadata Filtering","metadata_filtering"],[54,"Reranking","reranking"]]},{"no":8,"title":"Retrieval in production","short":"Recall and precision, query rewriting, permissions, citations, freshness and agentic RAG","lessons":[[55,"Recall vs. Precision","recall_vs_precision"],[56,"Query Rewriting","query_rewriting"],[57,"Permission-Aware Retrieval","permission_aware_retrieval"],[58,"Citation Grounding","citation_grounding"],[59,"Keeping the Index Fresh","keeping_the_index_fresh"],[60,"Agentic RAG","agentic_rag"]]},{"no":9,"title":"How agents work","short":"The agent loop, coding and computer-use agents, workflows, stop conditions, context and memory","lessons":[[61,"What Makes an AI Agent","ai_agents"],[62,"How an Agent Like Claude Code Works","how_an_agent_works"],[63,"Computer-Use and Browser Agents","computer_use_agents"],[64,"Workflows vs. Agents: Start with the Simplest","workflows_vs_agents"],[65,"Agent Step Limits and Stop Conditions","agent_step_limits"],[66,"Context Engineering","context_engineering"],[67,"What Compacting a Conversation Means","compacting_a_conversation"],[68,"Agent Memory","agent_memory"]]},{"no":10,"title":"Tools, skills and protocols","short":"Designing tools, skills, frameworks, harnesses, multi-agent systems, MCP and A2A","lessons":[[69,"Designing Good Tools for Agents","designing_good_tools"],[70,"Teaching Your Agent New Skills","teaching_your_agent_new_skills"],[71,"Agent Frameworks vs. Calling Model APIs Directly","agent_frameworks"],[72,"Agent Harnesses","agent_harnesses"],[73,"Multi-Agent Systems","multi_agent_systems"],[74,"Model Context Protocol (MCP)","model_context_protocol"],[75,"Agent2Agent (A2A)","a2a_protocol"]]},{"no":11,"title":"Coding with agents and AI factories","short":"Spec-driven development, open-ended problems, tests, software factories and context systems","lessons":[[76,"Getting Started with GitHub Copilot CLI","github_copilot_cli"],[77,"Spec-Driven Development","spec_driven_development"],[78,"Give Your Agent Hard, Open-Ended Problems","giving_agents_open_ended_problems"],[79,"Tests as a Safety Net for Agent-Written Code","tests_for_agent_code"],[80,"AI Factories","ai_factories"],[81,"AI Software Factories","ai_software_factories"],[82,"Nightowl: kirupa.com's AI Software Factory","nightowl"],[83,"Context Systems: How an AI Factory Knows What It Needs","context_systems"],[84,"Building Your Own Context System","building_your_own_context_system"]]},{"no":12,"title":"Design systems and your own voice","short":"Design systems built for AI, and teaching a model to write like you","lessons":[[85,"Why AI Factories Need a Design System","design_systems_for_ai_factories"],[86,"Building Your Own AI-First Design System","building_your_own_design_system"],[87,"I Trained My AI to Write Like Me","trained_my_ai_to_write_like_me"],[88,"Training Your AI to Sound Like You","training_your_ai_to_sound_like_you"],[89,"Training Your Own Model to Sound Like You","training_your_own_model_to_sound_like_you"]]}]},{"name":"Ship to production","modules":[{"no":13,"title":"AI system architecture","short":"Gateways, routing, streaming, queues, batch inference, fallbacks, approvals and MLOps","lessons":[[90,"Model Gateway for Keys, Quotas, and Routing","model_gateway"],[91,"AI Gateways: One Account, Many Models","ai_gateways"],[92,"Routing Easy Tasks to Cheaper Models","routing_to_cheaper_models"],[93,"Streaming Responses","streaming_responses"],[94,"Async Processing with Queues","async_processing_with_queues"],[95,"Batch vs. Real-Time Inference","batch_vs_realtime_inference"],[96,"Fallback Models","fallback_models"],[97,"Human Approval for Risky Actions","human_approval_for_risky_actions"],[98,"Deploying an Agent","deploying_an_agent"],[99,"How a Chatbot Inside Slack Works","slack_chatbot"],[100,"What Is MLOps?","what_is_mlops"]]},{"no":14,"title":"Cost and performance","short":"Token budgets, caching, cost per user, latency, speculative decoding, batching and quantization","lessons":[[101,"Token Budget per Request","token_budget_per_request"],[102,"Prompt Caching","prompt_caching"],[103,"Semantic Caching","semantic_caching"],[104,"Cost per Query and Cost per User","cost_per_query_and_user"],[105,"Time to First Token","time_to_first_token"],[106,"Speculative Decoding","speculative_decoding"],[107,"Request Batching","request_batching"],[108,"Quantization","quantization"],[109,"Backpressure and Load Shedding","backpressure_and_load_shedding"]]},{"no":15,"title":"Evaluation and quality","short":"Evals, error analysis, golden datasets, LLM judges, regression tests, A/B tests and feedback","lessons":[[110,"What Are LLM Evals?","what_are_llm_evals"],[111,"Error Analysis on Real Traces","error_analysis_on_traces"],[112,"Golden Datasets","golden_datasets"],[113,"Offline vs. Online Evals","offline_vs_online_evals"],[114,"LLM-as-Judge, Checked Against Human Labels","llm_as_judge"],[115,"Regression Tests on Every Prompt Change","prompt_regression_tests"],[116,"Faithfulness and Groundedness","faithfulness_and_groundedness"],[117,"A/B Testing","ab_testing"],[118,"User Feedback Loops","user_feedback_loops"]]},{"no":16,"title":"Reliability and security","short":"Timeouts, degradation, tracing, PII, guardrails, least privilege, prompt injection and audit logs","lessons":[[119,"Timeouts, Retries, and Circuit Breakers","timeouts_retries_circuit_breakers"],[120,"Graceful Degradation","graceful_degradation"],[121,"Tracing and Prompt Logs","tracing_and_prompt_logs"],[122,"Token and Cost Metrics","token_and_cost_metrics"],[123,"PII Redaction","pii_redaction"],[124,"Guardrails for Inputs and Outputs","guardrails"],[125,"Least-Privilege Access for Tools","least_privilege_tools"],[126,"Prompt Injection Defense","prompt_injection_defense"],[127,"The Lethal Trifecta","lethal_trifecta"],[128,"Audit Logs","audit_logs"]]}]},{"name":"Judgment","modules":[{"no":17,"title":"AI safety and society","short":"Why models misbehave, interpretability, bias, spotting AI content and regulation","lessons":[[129,"Why AI Models Misbehave","why_ai_models_misbehave"],[130,"Looking Inside an AI Model","interpretability"],[131,"AI Bias and Fairness","ai_bias_and_fairness"],[132,"Spotting AI-Generated Content","spotting_ai_generated_content"],[133,"AI Regulation Around the World","ai_regulation_around_the_world"]]},{"no":18,"title":"Systems judgment","short":"Rules vs reasoning, Chesterton's fence, legacy code, debt, normal accidents and blast radius","lessons":[[134,"Rules vs. Reasoning","rules_vs_reasoning"],[135,"Chesterton's Fence","chestertons_fence"],[136,"Reading a Codebase You Didn't Write","reading_unfamiliar_code"],[137,"Untangling Tribal Knowledge","tribal_knowledge"],[138,"Strangler Fig Migrations","strangler_fig_migrations"],[139,"Technical, Context, and Evaluation Debt","three_kinds_of_debt"],[140,"Normal Accidents","normal_accidents"],[141,"Silent Failures","silent_failures"],[142,"Red-Teaming Human Behavior","red_teaming_humans"],[143,"Blast Radius","blast_radius"]]}]}] },
  { key: 'ai', name: 'AI Engineering', hash: 'ai-engineering', code: 'AI',
    blurb: 'How models are built, served, evaluated and wired into products people rely on: search, retrieval and recommendation in depth.',
    parts: [{ name: 'Retrieval and ranking', modules: [
      mod(1, 'How search learned to understand you', 'From TF-IDF and BM25 to embeddings, vector search and retrieval-augmented generation'),
      mod(2, 'Embeddings for ML systems', 'Two-tower models, negative sampling, evaluation and the cold-start problem') ] }] },
  { key: 'sd', name: 'System Design', hash: 'system-design', code: 'SD',
    blurb: 'How real systems store, move, protect and scale data, and the trade-offs behind every box and arrow.',
    parts: [
      { name: 'Data', modules: [mod(1, 'How data compression works', 'From run-length encoding to ZIP, and why a good predictor is also a good compressor')] },
      { name: 'Moving data between services', modules: [
        mod(2, 'Event-driven architecture', 'Events, brokers, delivery guarantees and the transactional outbox'),
        mod(3, 'Kafka vs RabbitMQ', 'A replayable log or a smart broker, and how to choose'),
        mod(4, 'Durable workflows with Temporal', 'Multi-step processes that survive crashes, retries and deploys') ] },
      { name: 'Shipping', modules: [mod(5, 'Deploying an app to production', 'From commit to live, safely: builds, rollouts, canaries and rollbacks')] } ] },
  { key: 'cm', name: 'Communication', hash: 'communication', code: 'CM',
    blurb: 'Writing, explaining, presenting, persuading and listening for people who build products: 4 modules from plain language to writing in public.',
    credit: { name: 'Kirupa Chinnathambi', title: 'Communication: Writing, Explaining, and Presenting for Builders', url: 'https://www.kirupa.com/communication/index.htm', base: 'https://www.kirupa.com/communication/' },
    parts: [{"name": "Write", "modules": [{"no": 1, "title": "Writing basics", "short": "Why communication is a builder's skill, plain language, writing as thinking, explaining with pictures, and asking good questions", "lessons": [[1, "Introduction to Communication", "introduction_to_communication"], [2, "Plain Language", "plain_language"], [3, "Writing Is Thinking", "writing_is_thinking"], [4, "Explaining with Pictures", "explaining_with_pictures"], [5, "Asking Good Questions", "asking_good_questions"]]}, {"no": 2, "title": "Writing at work", "short": "The curse of knowledge, one-page memos, status updates people read, documentation people use, and async communication", "lessons": [[6, "The Curse of Knowledge", "curse_of_knowledge"], [7, "One-Page Memos", "one_page_memos"], [8, "Status Updates People Read", "status_updates"], [9, "Documentation People Use", "documentation"], [10, "Async Communication", "async_communication"]]}]}, {"name": "Persuade and lead", "modules": [{"no": 3, "title": "Persuasion and presence", "short": "Narrative design, storytelling with data, demos that land, presenting to skeptics, and listening", "lessons": [[11, "Narrative Design", "narrative_design"], [12, "Storytelling with Data", "storytelling_with_data"], [13, "Demos That Land", "demos_that_land"], [14, "Presenting to Skeptics", "presenting_to_skeptics"], [15, "Listening", "listening"]]}, {"no": 4, "title": "Communicating at scale", "short": "Communicating in a crisis, and writing in public", "lessons": [[16, "Communicating in a Crisis", "crisis_communication"], [17, "Writing in Public", "writing_in_public"]]}]}] }
];
const SHELF = k => COURSES.find(c => c.key === k);
const courseOf = b => COURSES.find(c => c.key === b.track);

/* The catalogue. A new lecture = one entry here + its files in lectures/. */
const BOOKS = [
  { id: 'compression', ink: 'lime', track: 'sd', no: 1,
    title: 'How data compression works',
    short: 'From run-length encoding to ZIP',
    sub: 'From run-length encoding to ZIP, and why a good predictor is also a good compressor.',
    parts: 10, plates: 11, minutes: 80, added: '13 Dec 2026',
    src: 'compression.html', js: '/lectures/compression.js' },
  { id: 'search', ink: 'pink', track: 'ai', no: 1,
    title: 'How search learned to understand you',
    short: 'From TF-IDF to RAG',
    sub: 'From counting words with TF-IDF to embeddings, vector search and retrieval-augmented generation.',
    parts: 10, plates: 7, minutes: 70, added: '13 Dec 2026',
    src: 'search.html', js: '/lectures/search.js' },
  { id: 'events', ink: 'violet', track: 'sd', no: 2,
    title: 'Event-driven architecture',
    short: 'Events, brokers and the outbox',
    sub: 'Why systems announce what happened instead of calling each other, and how to make events reliable: idempotency, ordering and the outbox.',
    parts: 10, plates: 7, minutes: 60, added: '13 Dec 2026',
    src: 'events.html', js: '/lectures/events.js' },
  { id: 'deploy', ink: 'cyan', track: 'sd', no: 5,
    title: 'Deploying an app to production',
    short: 'From commit to live, safely',
    sub: 'Containers, infrastructure as code, environment variables, DNS, email, CI/CD, database migrations and safe releases.',
    parts: 10, plates: 7, minutes: 75, added: '13 Dec 2026',
    src: 'deploy.html', js: '/lectures/deploy.js' },
  { id: 'workflows', ink: 'yellow', track: 'sd', no: 4,
    title: 'Durable workflows with Temporal',
    short: 'Multi-step processes that survive crashes',
    sub: 'How workflows, activities, event history and replay keep long multi-step processes alive through crashes, retries and waits of days.',
    parts: 10, plates: 7, minutes: 60, added: '13 Dec 2026',
    src: 'workflows.html', js: '/lectures/workflows.js' },
  { id: 'embeddings', ink: 'mint', track: 'ai', no: 2,
    title: 'Embeddings for ML systems',
    short: 'Two towers, negatives and cold start',
    sub: 'How to train embeddings that put the right things close together: matrix factorization, two-tower models, InfoNCE, hard negatives, graphs, and serving them in production.',
    parts: 10, plates: 7, minutes: 75, added: '13 Dec 2026',
    src: 'embeddings.html', js: '/lectures/embeddings.js' },
  { id: 'kafka', ink: 'lav', track: 'sd', no: 3,
    title: 'Kafka vs RabbitMQ',
    short: 'A log or a broker',
    sub: 'Why a broker that deletes messages and a log that keeps them solve different problems: routing, offsets, ordering, throughput, delivery guarantees and how to choose.',
    parts: 10, plates: 7, minutes: 60, added: '13 Dec 2026',
    src: 'kafka.html', js: '/lectures/kafka.js' },
  { id: 'llms', ink: 'cyan', track: 'af', no: 1,
    title: 'How LLMs work',
    short: 'From next-token prediction to reasoning',
    sub: 'What AI is, where it came from, and how a large language model turns a request into a reply: tokens, cost, context windows, hallucinations, post-training and reasoning.',
    parts: 11, plates: 8, minutes: 80, added: '13 Dec 2026',
    src: 'llms.html', js: '/lectures/llms.js' },
  { id: 'mlfound', ink: 'violet', track: 'af', no: 2,
    title: 'Machine learning foundations',
    short: 'How models learn from data',
    sub: 'The supervised learning loop, regression, overfitting, classifier metrics, trees and forests, clustering, reinforcement learning, and how neural networks learn.',
    parts: 10, plates: 8, minutes: 85, added: '13 Dec 2026',
    src: 'mlfound.html', js: '/lectures/mlfound.js' },
  { id: 'inside', ink: 'yellow', track: 'af', no: 3,
    title: 'Inside the model',
    short: 'Attention, KV cache, experts, scale',
    sub: 'Tensors, how attention works, the transformer block, the KV cache, dense and mixture-of-experts models, training compute, scaling laws and training data.',
    parts: 9, plates: 6, minutes: 75, added: '13 Dec 2026',
    src: 'inside.html', js: '/lectures/inside.js' },
  { id: 'senses', ink: 'pink', track: 'af', no: 4,
    title: 'Images, sound and generative models',
    short: 'Seeing, drawing, hearing, speaking',
    sub: 'Convolutions and vision transformers, CLIP, the families of generative models, diffusion, video, speech recognition and synthesis, and world models for robots.',
    parts: 9, plates: 6, minutes: 75, added: '13 Dec 2026',
    src: 'senses.html', js: '/lectures/senses.js' },
  { id: 'landscape', ink: 'lime', track: 'af', no: 5,
    title: 'The model landscape',
    short: 'Open, local, small, benchmarked',
    sub: 'What open really means, Hugging Face, running models locally, small versus large, distillation, reading benchmarks, AI slop, and the Claude-assisted Riemann Hypothesis proof.',
    parts: 8, plates: 6, minutes: 65, added: '13 Dec 2026',
    src: 'landscape.html', js: '/lectures/landscape.js' },
  { id: 'talking', ink: 'mint', track: 'af', no: 6,
    title: 'Talking to a model',
    short: 'Prompts, sampling, JSON and tools',
    sub: 'Prompting basics and few-shot examples, system and user prompts, temperature and top-k, top-p and min-p, structured outputs, tool calling, and when to fine-tune.',
    parts: 8, plates: 6, minutes: 65, added: '13 Dec 2026',
    src: 'talking.html', js: '/lectures/talking.js' },
  { id: 'rag', ink: 'lav', track: 'af', no: 7,
    title: 'Retrieval-augmented generation',
    short: 'Embed, index, chunk, fuse, filter, rerank',
    sub: 'What RAG is, embeddings for retrieval, vector databases and ANN indexes, chunk size and overlap, hybrid keyword and vector search, metadata filtering, and reranking.',
    parts: 7, plates: 7, minutes: 70, added: '13 Dec 2026',
    src: 'rag.html', js: '/lectures/rag.js' },
  { id: 'ragprod', ink: 'cyan', track: 'af', no: 8,
    title: 'Retrieval in production',
    short: 'Measure, rewrite, permit, cite, refresh',
    sub: 'Recall and precision, query rewriting, permission-aware retrieval, citation grounding, keeping the index fresh, and agentic RAG.',
    parts: 6, plates: 6, minutes: 60, added: '14 Dec 2026',
    src: 'ragprod.html', js: '/lectures/ragprod.js' },
  { id: 'agents', ink: 'violet', track: 'af', no: 9,
    title: 'How agents work',
    short: 'Loops, tools, limits, context, memory',
    sub: 'What makes an agent, how a coding agent works, computer-use and browser agents, workflows versus agents, step limits, context engineering, compaction and memory.',
    parts: 8, plates: 6, minutes: 75, added: '14 Dec 2026',
    src: 'agents.html', js: '/lectures/agents.js' },
  { id: 'tools', ink: 'yellow', track: 'af', no: 10,
    title: 'Tools, skills and protocols',
    short: 'Tool design, skills, harnesses, MCP, A2A',
    sub: 'Designing tools for agents, skills and progressive disclosure, frameworks versus direct calls, harnesses and permissions, multi-agent systems, MCP and A2A.',
    parts: 7, plates: 6, minutes: 70, added: '14 Dec 2026',
    src: 'tools.html', js: '/lectures/tools.js' },
  { id: 'factory', ink: 'pink', track: 'af', no: 11,
    title: 'Coding with agents and AI factories',
    short: 'Specs, tests, factories, context',
    sub: 'A terminal coding agent, spec-driven development, open-ended problems, tests as a safety net, AI factories, software factories and Nightowl, and context systems.',
    parts: 7, plates: 4, minutes: 65, added: '14 Dec 2026',
    src: 'factory.html', js: '/lectures/factory.js' },
  { id: 'voice', ink: 'lime', track: 'af', no: 12,
    title: 'Design systems and your own voice',
    short: 'Tokens, linters, stylometry, fine-tuning',
    sub: 'Why AI factories need a design system, building an AI-first one, measuring and teaching a writing voice, and training a model to sound like you.',
    parts: 4, plates: 3, minutes: 45, added: '14 Dec 2026',
    src: 'voice.html', js: '/lectures/voice.js' },
  { id: 'arch', ink: 'mint', track: 'af', no: 13,
    title: 'AI system architecture',
    short: 'Gateways, routing, queues, fallbacks',
    sub: 'Model and AI gateways, routing to cheaper models, streaming, queues and batch inference, fallback models, human approval, deploying an agent, a Slack bot, and MLOps.',
    parts: 9, plates: 5, minutes: 75, added: '14 Dec 2026',
    src: 'arch.html', js: '/lectures/arch.js' },
  { id: 'cost', ink: 'lav', track: 'af', no: 14,
    title: 'Cost and performance',
    short: 'Budgets, caching, latency, serving',
    sub: 'Token budgets, prompt and semantic caching, cost per query and per user, time to first token, speculative decoding, request batching, quantisation, and load shedding.',
    parts: 8, plates: 6, minutes: 75, added: '14 Dec 2026',
    src: 'cost.html', js: '/lectures/cost.js' },
  { id: 'evals', ink: 'cyan', track: 'af', no: 15,
    title: 'Evaluation and quality',
    short: 'Error analysis, judges, regressions, A/B',
    sub: 'What evals are, error analysis on traces, golden datasets, offline and online evals, LLM judges checked against people, regression tests, faithfulness, A/B tests and feedback.',
    parts: 9, plates: 4, minutes: 70, added: '14 Dec 2026',
    src: 'evals.html', js: '/lectures/evals.js' },
  { id: 'secure', ink: 'violet', track: 'af', no: 16,
    title: 'Reliability and security',
    short: 'Retries, traces, PII, injection, trifecta',
    sub: 'Timeouts and retries, graceful degradation, tracing and cost metrics, PII redaction, guardrails, least privilege, prompt injection, the lethal trifecta, and audit logs.',
    parts: 9, plates: 4, minutes: 75, added: '14 Dec 2026',
    src: 'secure.html', js: '/lectures/secure.js' },
  { id: 'society', ink: 'yellow', track: 'af', no: 17,
    title: 'AI safety and society',
    short: 'Misbehaviour, interpretability, fairness, law',
    sub: 'Why models misbehave, what interpretability has found inside them, bias and fairness, spotting AI-generated content, and AI regulation around the world as of December 2026.',
    parts: 5, plates: 4, minutes: 55, added: '14 Dec 2026',
    src: 'society.html', js: '/lectures/society.js' },
  { id: 'judgment', ink: 'pink', track: 'af', no: 18,
    title: 'Systems judgment',
    short: 'Fences, migrations, accidents, blast radius',
    sub: 'Rules versus reasoning, Chesterton\'s fence, reading unfamiliar code, tribal knowledge, strangler fig migrations, three kinds of debt, normal accidents, silent failures, human red-teaming and blast radius.',
    parts: 10, plates: 3, minutes: 70, added: '14 Dec 2026',
    src: 'judgment.html', js: '/lectures/judgment.js' },
  { id: 'cm-basics', ink: 'lime', track: 'cm', no: 1,
    title: 'Writing basics',
    short: 'Plain words, clear thinking, good questions',
    sub: 'Why communication is part of building, plain language, writing as a way to think, explaining with pictures, and asking questions that get good answers.',
    parts: 6, plates: 5, minutes: 50, added: '14 Dec 2026',
    src: 'cm-basics.html', js: '/lectures/cm-basics.js' },
  { id: 'cm-work', ink: 'pink', track: 'cm', no: 2,
    title: 'Writing at work',
    short: 'Memos, updates, docs and async',
    sub: 'The curse of knowledge, one-page memos, status updates people read, documentation people use, and working asynchronously across time zones.',
    parts: 6, plates: 6, minutes: 50, added: '14 Dec 2026',
    src: 'cm-work.html', js: '/lectures/cm-work.js' },
  { id: 'cm-presence', ink: 'cyan', track: 'cm', no: 3,
    title: 'Persuasion and presence',
    short: 'Stories, charts, demos, skeptics, listening',
    sub: 'Narrative design, storytelling with data, demos that land, presenting to skeptics, and listening.',
    parts: 6, plates: 6, minutes: 50, added: '14 Dec 2026',
    src: 'cm-presence.html', js: '/lectures/cm-presence.js' },
  { id: 'cm-scale', ink: 'yellow', track: 'cm', no: 4,
    title: 'Communicating at scale',
    short: 'Crisis updates and writing in public',
    sub: 'Communicating during an incident, from first notice to postmortem, and writing in public, plus a wrap-up of the whole course.',
    parts: 4, plates: 3, minutes: 35, added: '14 Dec 2026',
    src: 'cm-scale.html', js: '/lectures/cm-scale.js' }
];

/* each book prints in its own risograph ink; new books take the next ink in the ring */
const INKS = ['lime', 'pink', 'violet', 'cyan', 'yellow', 'mint', 'lav'];
BOOKS.forEach((b, i) => { b.ink = b.ink || INKS[i % INKS.length]; });

export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shelfmark = b => SHELF(b.track).code + ' ' + b.no;

/* cover illustrations: one geometric picture of each book's idea (SVG strings) */
const W = '#FFFFFF', A = 'var(--p1)', B = 'var(--p2)', K = '#111111';
const ART = {
  compression: () => { let o = ''; const rows = [[7, W, 0, W], [3, A, 4, W], [5, B, 2, W]];
    rows.forEach(([n1, c1, n2, c2], r) => { const y = 34 + r * 30; for (let i = 0; i < 7; i++) o += `<rect x="${16 + i * 13}" y="${y}" width="10" height="16" rx="2" fill="${i < n1 ? c1 : c2}"/>`;
      const w1 = n1 * 7.4, w2 = n2 * 7.4; o += `<rect x="134" y="${y}" width="${w1}" height="16" rx="3" fill="${c1}"/>` + (n2 ? `<rect x="${136 + w1}" y="${y}" width="${w2}" height="16" rx="3" fill="${c2}"/>` : ''); });
    return o + `<path d="M110 62l10 13-10 13" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="174" cy="18" r="9" fill="${A}"/>`; },
  search: () => { let o = '', x = 7; const r = () => (x = (x * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 26; i++) o += `<circle cx="${(12 + r() * 176).toFixed(1)}" cy="${(12 + r() * 120).toFixed(1)}" r="${(2 + r() * 2.5).toFixed(1)}" fill="${W}" opacity="${(.45 + r() * .55).toFixed(2)}"/>`;
    const c = [80, 66], pts = [[66, 52], [96, 56], [74, 84]];
    o += pts.map(p => `<line x1="${c[0]}" y1="${c[1]}" x2="${p[0]}" y2="${p[1]}" stroke="${W}" stroke-width="2"/><circle cx="${p[0]}" cy="${p[1]}" r="5.5" fill="${B}"/>`).join('');
    return o + `<circle cx="${c[0]}" cy="${c[1]}" r="6" fill="${W}"/><circle cx="${c[0]}" cy="${c[1]}" r="36" fill="none" stroke="${A}" stroke-width="9"/><line x1="107" y1="93" x2="146" y2="130" stroke="${K}" stroke-width="13" stroke-linecap="round"/>`; },
  events: () => { const c = [100, 76]; let o = [64, 46, 30].map((rr, i) => `<circle cx="${c[0]}" cy="${c[1]}" r="${rr}" fill="none" stroke="${W}" stroke-width="2" opacity="${[.35, .6, .9][i]}"/>`).join('');
    [[-150, B], [-60, W], [20, W], [110, W], [170, A]].forEach(([deg, f]) => { const a = deg * Math.PI / 180, x = c[0] + 64 * Math.cos(a), y = c[1] + 64 * Math.sin(a); o += `<line x1="${c[0]}" y1="${c[1]}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${W}" stroke-width="1.6" stroke-dasharray="3 4"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="${f}"/>`; });
    return o + `<circle cx="${c[0]}" cy="${c[1]}" r="17" fill="${A}"/><circle cx="${c[0]}" cy="${c[1]}" r="6" fill="${K}"/>`; },
  embeddings: () => { let o = '', x = 11; const r = () => (x = (x * 16807) % 2147483647) / 2147483647;
    const cs = [[52, 48, A], [142, 44, B], [98, 108, W]];
    cs.forEach(([cx, cy, f]) => { o += `<circle cx="${cx}" cy="${cy}" r="27" fill="none" stroke="${W}" stroke-width="1.5" stroke-dasharray="3 4" opacity=".7"/>`; for (let i = 0; i < 5; i++) { const a = r() * 6.28, d = 6 + r() * 14; o += `<circle cx="${(cx + d * Math.cos(a)).toFixed(1)}" cy="${(cy + d * Math.sin(a)).toFixed(1)}" r="4.5" fill="${f}"/>`; } });
    return o + `<path d="M52 48L142 44M52 48L98 108" stroke="${K}" stroke-width="3" stroke-linecap="round"/><circle cx="52" cy="48" r="8" fill="${K}"/><rect x="156" y="98" width="30" height="8" rx="2" fill="${K}"/><rect x="156" y="110" width="22" height="8" rx="2" fill="${K}"/><rect x="156" y="122" width="26" height="8" rx="2" fill="${K}"/>`; },
  kafka: () => { let o = '';
    for (let i = 0; i < 4; i++) o += `<rect x="${18 + i * 18}" y="34" width="14" height="22" rx="3" fill="${W}" opacity="${1 - i * .2}"/>`;
    o += `<path d="M96 45h14" stroke="${W}" stroke-width="3"/><circle cx="122" cy="45" r="9" fill="${B}"/><path d="M128 39l8-6M128 51l8 6" stroke="${W}" stroke-width="2"/>`;
    for (let i = 0; i < 9; i++) o += `<rect x="${18 + i * 18}" y="92" width="14" height="22" rx="3" fill="${i < 6 ? A : W}"/>`;
    return o + `<path d="M25 126V136M79 126V136" stroke="${K}" stroke-width="3"/><path d="M19 130l6-6 6 6M73 130l6-6 6 6" fill="none" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><circle cx="178" cy="45" r="11" fill="none" stroke="${W}" stroke-width="2" stroke-dasharray="3 3"/>`; },
  llms: () => { const ws = [[18, 30, 46], [70, 30, 34], [110, 30, 42]]; let o = ws.map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="16" fill="${K}"/>`).join('');
    const ps = [[.62, A], [.21, W], [.1, B], [.07, W]]; ps.forEach(([p, f], i) => { o += `<rect x="18" y="${62 + i * 20}" width="${(p * 230).toFixed(1)}" height="13" fill="${f}" stroke="${K}" stroke-width="2"/>`; });
    return o + `<rect x="158" y="27" width="26" height="22" fill="${A}" stroke="${K}" stroke-width="3"/><path d="M164 38h14" stroke="${K}" stroke-width="3"/>`; },
  mlfound: () => { let o = '', x = 5; const r = () => (x = (x * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 34; i++) { const a = r() * 6.283, c = i % 2, rad = c ? 36 + r() * 12 : r() * 22; o += `<circle cx="${(100 + rad * Math.cos(a) * 1.3).toFixed(1)}" cy="${(75 + rad * Math.sin(a)).toFixed(1)}" r="4.5" fill="${c ? A : W}" stroke="${K}" stroke-width="1.5"/>`; }
    return o + `<ellipse cx="100" cy="75" rx="38" ry="29" fill="none" stroke="${K}" stroke-width="3" stroke-dasharray="6 4"/>`; },
  inside: () => { const xs = [22, 58, 94, 130, 166]; let o = xs.map((x, i) => `<rect x="${x - 14}" y="104" width="28" height="18" fill="${i === 4 ? A : W}" stroke="${K}" stroke-width="2"/>`).join('');
    [[0, 5], [1, 2], [3, 7]].forEach(([k, w]) => { o += `<path d="M166 102 Q ${(166 + xs[k]) / 2} ${102 - (166 - xs[k]) * .55} ${xs[k]} 102" fill="none" stroke="${K}" stroke-width="${w}"/>`; });
    return o + `<circle cx="170" cy="26" r="10" fill="${B}" stroke="${K}" stroke-width="2.5"/>`; },
  senses: () => { let o = '', x = 3; const r = () => (x = (x * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 40; i++) { const t = i / 40 * 6.283, hx = 16 * Math.sin(t) ** 3, hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t), j = i % 3 === 0; o += `<circle cx="${(130 + hx * 2.6 + (j ? (r() - .5) * 30 : 0)).toFixed(1)}" cy="${(70 - hy * 2.6 + (j ? (r() - .5) * 30 : 0)).toFixed(1)}" r="3.5" fill="${j ? W : A}" stroke="${K}" stroke-width="1"/>`; }
    for (let i = 0; i < 18; i++) o += `<circle cx="${(20 + r() * 50).toFixed(1)}" cy="${(20 + r() * 110).toFixed(1)}" r="3" fill="${W}" stroke="${K}" stroke-width="1"/>`;
    return o + `<path d="M74 75h16" stroke="${K}" stroke-width="4"/><path d="M86 68l8 7-8 7" fill="none" stroke="${K}" stroke-width="4"/>`; },
  landscape: () => { const P = [[30, 110, 7, W], [70, 88, 10, A], [120, 64, 14, B], [168, 38, 19, K]]; let o = `<path d="M18 130H190M18 130V14" stroke="${K}" stroke-width="3"/>`;
    P.forEach(([x, y, r, f]) => o += `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${K}" stroke-width="2.5"/>`); return o; },
  'cm-scale': () => { let o = `<path d="M12 80H192" stroke="${K}" stroke-width="4"/><rect x="12" y="68" width="150" height="24" fill="${W}" stroke="${K}" stroke-width="2.5"/>`;
    for (let i = 0; i < 6; i++) { const x = 22 + i * 28; o += `<path d="M${x} 80V110" stroke="${K}" stroke-width="2.5"/><rect x="${x - 9}" y="106" width="18" height="14" fill="${A}" stroke="${K}" stroke-width="2"/>`; }
    return o + `<circle cx="176" cy="40" r="16" fill="${B === K ? W : B}" stroke="${K}" stroke-width="3"/><path d="M176 30v12M176 48v1" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`; },
  'cm-presence': () => { const G = [[96, 90, 84, 80, 76], [92, 86, 80, 72, 62]]; let o = `<path d="M14 120H190M14 120V16" stroke="${K}" stroke-width="3"/>`;
    o += `<path d="M20 100L60 92L100 84L140 76L180 68" fill="none" stroke="${K}" stroke-width="2" opacity=".35"/><path d="M20 106L60 100L100 98L140 94L180 92" fill="none" stroke="${K}" stroke-width="2" opacity=".35"/>`;
    return o + `<path d="M20 50L60 44L100 46L120 70L150 92L180 104" fill="none" stroke="${A}" stroke-width="6"/><path d="M110 20V118" stroke="${K}" stroke-width="2" stroke-dasharray="4 4"/>`; },
  'cm-work': () => `<rect x="20" y="20" width="160" height="110" fill="${W}" stroke="${K}" stroke-width="3"/><rect x="20" y="20" width="160" height="20" fill="${K}"/><rect x="32" y="50" width="56" height="16" fill="${A}" stroke="${K}" stroke-width="2"/><path d="M32 78h130M32 92h110M32 106h120M32 120h80" stroke="${K}" stroke-width="5" opacity=".25"/>`,
  'cm-basics': () => { let o = '';
    for (let i = 0; i < 5; i++) o += `<path d="M14 ${24 + i * 12}h${150 - (i * 37) % 60}" stroke="${K}" stroke-width="5" stroke-linecap="round" opacity=".35"/>`;
    return o + `<path d="M14 104h120" stroke="${K}" stroke-width="8" stroke-linecap="round"/><rect x="146" y="90" width="44" height="28" fill="${A}" stroke="${K}" stroke-width="2.5"/><path d="M154 104l8 7 16-15" fill="none" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/>`; },
  judgment: () => { let o = `<path d="M120 10V140" stroke="${K}" stroke-width="5" stroke-dasharray="9 5"/>`; const P = [[24, 30], [60, 22], [40, 64], [84, 56], [24, 104], [70, 100], [100, 120], [150, 40], [176, 80], [150, 116]];
    [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [3, 5], [4, 5], [5, 6], [3, 7], [7, 8], [8, 9], [6, 9]].forEach(([a, b]) => o += `<path d="M${P[a].join(' ')}L${P[b].join(' ')}" stroke="${K}" stroke-width="2"/>`);
    P.forEach((p, i) => o += `<circle cx="${p[0]}" cy="${p[1]}" r="9" fill="${i < 2 ? K : i < 7 ? A : W}" stroke="${K}" stroke-width="2.5"/>`); return o; },
  society: () => { const P = [[16, 110], [46, 84], [76, 64], [106, 56], [136, 62], [166, 84], [190, 112]], Q = [[16, 112], [46, 92], [76, 70], [106, 50], [136, 34], [166, 22], [190, 14]];
    return `<path d="M12 130H194M12 130V10" stroke="${K}" stroke-width="3"/><path d="M${Q.map(p => p.join(' ')).join('L')}" fill="none" stroke="${K}" stroke-width="3" stroke-dasharray="6 4"/><path d="M${P.map(p => p.join(' ')).join('L')}" fill="none" stroke="${A}" stroke-width="6"/><circle cx="106" cy="56" r="8" fill="${B === K ? W : B}" stroke="${K}" stroke-width="2.5"/>`; },
  secure: () => `<circle cx="78" cy="62" r="40" fill="${A}" fill-opacity=".55" stroke="${K}" stroke-width="3"/><circle cx="122" cy="62" r="40" fill="${W}" fill-opacity=".55" stroke="${K}" stroke-width="3"/><circle cx="100" cy="100" r="40" fill="${B}" fill-opacity=".45" stroke="${K}" stroke-width="3"/><circle cx="100" cy="76" r="8" fill="${K}"/>`,
  evals: () => { let o = ''; const P = [1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1];
    P.forEach((v, i) => o += `<rect x="${16 + (i % 5) * 26}" y="${22 + Math.floor(i / 5) * 26}" width="20" height="20" fill="${v ? A : K}" stroke="${K}" stroke-width="2"/>`);
    return o + `<path d="M156 92l10 12 22-30" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`; },
  cost: () => { const S = [26, 36, 60, 48, 22]; let x = 14, o = '';
    S.forEach((w, i) => { o += `<rect x="${x}" y="44" width="${w}" height="34" fill="${i < 2 ? A : i === 4 ? K : W}" stroke="${K}" stroke-width="2"/>`; x += w; });
    x = 14; [3, 4, 60, 48, 22].forEach((w, i) => { o += `<rect x="${x}" y="96" width="${w}" height="34" fill="${i < 2 ? A : i === 4 ? K : W}" stroke="${K}" stroke-width="2"/>`; x += w; });
    return o + `<text x="190" y="66" text-anchor="end" font-size="14" font-weight="700" fill="${K}">$</text><text x="190" y="118" text-anchor="end" font-size="14" font-weight="700" fill="${B === K ? W : B}">$</text>`; },
  arch: () => { let o = `<rect x="80" y="48" width="40" height="56" fill="${A}" stroke="${K}" stroke-width="3"/>`;
    [0, 1, 2, 3].forEach(i => o += `<rect x="12" y="${26 + i * 28}" width="40" height="18" fill="${W}" stroke="${K}" stroke-width="2"/><path d="M52 ${35 + i * 28}L80 76" stroke="${K}" stroke-width="2"/>`);
    [0, 1, 2].forEach(i => o += `<rect x="148" y="${30 + i * 36}" width="44" height="24" fill="${i === 2 ? B : W}" stroke="${K}" stroke-width="2.5"/><path d="M120 76L148 ${42 + i * 36}" stroke="${K}" stroke-width="2"/>`);
    return o; },
  voice: () => { let o = '', x = 7; const r = () => (x = (x * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 12; i++) o += `<rect x="${14 + (i % 4) * 22 + (r() - .5) * 8}" y="${30 + Math.floor(i / 4) * 24 + (r() - .5) * 8}" width="16" height="16" fill="${i % 3 ? W : A}" stroke="${K}" stroke-width="2" transform="rotate(${(r() - .5) * 30} ${22 + (i % 4) * 22} ${38 + Math.floor(i / 4) * 24})"/>`;
    for (let i = 0; i < 9; i++) o += `<rect x="${120 + (i % 3) * 24}" y="${30 + Math.floor(i / 3) * 24}" width="18" height="18" fill="${A}" stroke="${K}" stroke-width="2"/>`;
    return o + `<path d="M104 64h10" stroke="${K}" stroke-width="3"/><path d="M110 58l6 6-6 6" fill="none" stroke="${K}" stroke-width="3"/><path d="M14 122c20-14 40 10 60-4s40 10 60-4 40 10 60-4" fill="none" stroke="${B === K ? W : B}" stroke-width="4"/>`; },
  factory: () => { let o = `<path d="M10 116H192" stroke="${K}" stroke-width="4"/>`;
    for (let i = 0; i < 4; i++) o += `<rect x="${14 + i * 46}" y="56" width="38" height="34" fill="${i === 2 ? B : W}" stroke="${K}" stroke-width="2.5"/>`;
    for (let i = 0; i < 6; i++) o += `<rect x="${18 + i * 30}" y="100" width="12" height="12" fill="${i % 2 ? A : W}" stroke="${K}" stroke-width="2"/>`;
    return o + `<circle cx="125" cy="34" r="8" fill="${K}"/><path d="M113 50c0-9 24-9 24 0" fill="${K}"/>`; },
  tools: () => { let o = `<rect x="16" y="56" width="52" height="36" fill="${A}" stroke="${K}" stroke-width="3"/><rect x="82" y="64" width="22" height="20" fill="${W}" stroke="${K}" stroke-width="2.5"/><path d="M68 74h14" stroke="${K}" stroke-width="3"/>`;
    for (let i = 0; i < 5; i++) { const y = 18 + i * 26; o += `<path d="M104 74C130 74 130 ${y + 9} 150 ${y + 9}" fill="none" stroke="${K}" stroke-width="2"/><rect x="150" y="${y}" width="40" height="18" fill="${i === 2 ? B : W}" stroke="${K}" stroke-width="2"/>`; }
    return o; },
  agents: () => { let o = `<circle cx="100" cy="76" r="44" fill="none" stroke="${K}" stroke-width="3" stroke-dasharray="7 6"/>`;
    [[100, 32, A], [138, 98, W], [62, 98, W]].forEach(([x, y, f]) => o += `<rect x="${x - 20}" y="${y - 13}" width="40" height="26" fill="${f}" stroke="${K}" stroke-width="2.5"/>`);
    return o + `<path d="M150 30l10-8 4 12z" fill="${K}"/><rect x="160" y="108" width="32" height="24" fill="${B}" stroke="${K}" stroke-width="2.5"/><path d="M166 116h8M166 124h18" stroke="${K}" stroke-width="2.5"/>`; },
  ragprod: () => { const R = [1, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0, 0]; let o = R.map((v, i) => `<rect x="${14 + (i % 6) * 22}" y="${34 + Math.floor(i / 6) * 22}" width="18" height="18" fill="${v ? A : W}" stroke="${K}" stroke-width="2"/>`).join('');
    return o + `<path d="M80 24v60" stroke="${K}" stroke-width="4"/><rect x="150" y="36" width="40" height="34" fill="${B}" stroke="${K}" stroke-width="2.5"/><path d="M158 36v-8a12 12 0 0 1 24 0v8" fill="none" stroke="${K}" stroke-width="3"/><path d="M14 112h176" stroke="${K}" stroke-width="3"/><circle cx="60" cy="112" r="6" fill="${A}" stroke="${K}" stroke-width="2"/><circle cx="120" cy="112" r="6" fill="${W}" stroke="${K}" stroke-width="2"/>`; },
  rag: () => { let o = ''; for (let i = 0; i < 9; i++) { const x = 16 + i * 13; o += `<rect x="${x}" y="${40 + (i % 3) * 4}" width="10" height="${84 - (i % 3) * 4}" fill="${i === 2 || i === 6 ? A : W}" stroke="${K}" stroke-width="1.8"/>`; }
    return o + `<path d="M134 84h22" stroke="${K}" stroke-width="3"/><path d="M150 77l8 7-8 7" fill="none" stroke="${K}" stroke-width="3"/><rect x="162" y="52" width="30" height="64" fill="${B}" stroke="${K}" stroke-width="2.5"/><path d="M168 66h18M168 76h18M168 86h12" stroke="${K}" stroke-width="2.5"/><circle cx="40" cy="22" r="11" fill="none" stroke="${K}" stroke-width="3"/><path d="M48 30l9 9" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`; },
  talking: () => { const h = [60, 46, 40, 30, 22, 14, 10, 6]; let o = h.map((v, i) => `<rect x="${18 + i * 21}" y="${118 - v}" width="16" height="${v}" fill="${i < 3 ? A : W}" stroke="${K}" stroke-width="2"/>`).join('');
    return o + `<path d="M80 30v96" stroke="${K}" stroke-width="3" stroke-dasharray="5 4"/><rect x="128" y="18" width="58" height="30" fill="${B}" stroke="${K}" stroke-width="2.5"/><path d="M138 33h38" stroke="${K}" stroke-width="3"/>`; },
  workflows: () => { const xs = [28, 72, 116, 160]; let o = `<path d="M28 92H160" stroke="${W}" stroke-width="3"/><path d="M116 70C116 30 28 30 28 70" fill="none" stroke="${B}" stroke-width="3" stroke-dasharray="5 5"/><path d="M22 62l6 9 7-8" fill="none" stroke="${B}" stroke-width="3" stroke-linejoin="round"/>`;
    xs.forEach((x, i) => o += `<circle cx="${x}" cy="92" r="${i === 2 ? 13 : 11}" fill="${i === 2 ? K : i < 2 ? A : W}"/>`);
    return o + `<path d="M110 86l12 12M122 86l-12 12" stroke="${W}" stroke-width="3" stroke-linecap="round"/><circle cx="176" cy="30" r="14" fill="none" stroke="${W}" stroke-width="3"/><path d="M176 21v10l6 4" fill="none" stroke="${W}" stroke-width="3" stroke-linecap="round"/>`; },
  deploy: () => { let o = '', d = '';
    for (let i = 0; i < 5; i++) { const x = 22 + i * 32, h = 16 + i * 20; o += `<rect x="${x}" y="${136 - h}" width="26" height="${h}" rx="3" fill="${W}" opacity="${.55 + i * .1}"/>`; d += `${i ? 'L' : 'M'}${x + 13} ${130 - h}`; }
    return o + `<path d="${d}" fill="none" stroke="${A}" stroke-width="3" stroke-dasharray="4 5" stroke-linecap="round"/><circle cx="163" cy="42" r="7" fill="${A}"/><line x1="163" y1="40" x2="163" y2="10" stroke="${K}" stroke-width="3"/><path d="M164 11h22l-7 7 7 7h-22z" fill="${B}"/>`; }
};
const artFallback = b => { let h = 0; for (const c of b.id) h = (h * 31 + c.charCodeAt(0)) % 997; return [60, 44, 28, 12].map((r, i) => `<circle cx="${70 + h % 60}" cy="75" r="${r}" fill="${[W, A, B, K][i]}" opacity="${i ? 1 : .9}"/>`).join(''); };
const art = b => `<svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${(ART[b.id] || (() => artFallback(b)))()}</svg>`;
const coverHTML = b => `<span class="cv" data-track="${b.track}" data-ink="${b.ink}"><span class="cv-top"><span>Shelfmark</span><span>${shelfmark(b)}</span></span><span class="cv-art">${art(b)}</span><span class="cv-mid"><b>${esc(b.title)}</b><small>${esc(b.short)}</small></span><span class="cv-bot"></span></span>`;

/* routes */
const coursePath = c => `/courses/${c.hash}`;
const bookPath = b => `${coursePath(courseOf(b))}/${b.id}`;
const courseByHash = h => COURSES.find(c => c.hash === h);
const bookById = id => BOOKS.find(b => b.id === id);
const modulesOf = c => c.parts.flatMap(p => p.modules);
const booksOf = c => BOOKS.filter(b => b.track === c.key).sort((x, y) => x.no - y.no);
const bookFor = (c, no) => BOOKS.find(b => b.track === c.key && b.no === no);
const mini = b => `<span class="mini" data-track="${b.track}" data-ink="${b.ink}" aria-hidden="true">${coverHTML(b)}</span>`;
const colo = '<svg aria-hidden="true"><use href="#colophon"/></svg>';

/* maps an old hash route (#rag, #system-design, #courses) to its new path */
function pathForHash(h) {
  h = decodeURIComponent(h || '').replace(/^#/, '');
  if (!h || h === 'library' || h === 'courses') return '/library';
  const c = courseByHash(h); if (c) return coursePath(c);
  const b = bookById(h); if (b) return bookPath(b);
  return null;
}

export { COURSES, BOOKS, SHELF, courseOf, shelfmark, ART, art, coverHTML, mini, colo, bookPath, coursePath, courseByHash, bookById, modulesOf, booksOf, bookFor, pathForHash };
