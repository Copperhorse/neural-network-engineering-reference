const selectionGuides = {
  tabular: {
    steps: [
      { cond: "1. Standard structured tabular dataset (mixed categoricals, noise, missing values)", rec: "Start with GBDTs (XGBoost / LightGBM / CatBoost); benchmark against a regularized MLP if a neural baseline is needed:", chips: ["MLP"] },
      { cond: "2. End-to-end differentiable pipeline or multimodal fusion", rec: "Use a residual MLP or sparse feature-selection network (choice depends on dimensionality and target complexity):", chips: ["MLP", "TabNet"] },
      { cond: "3. Unordered sets of entities per sample", rec: "Preserve permutation invariance with:", chips: ["Deep Sets"] },
      { cond: "4. Low-dimensional scientific / symbolic regression", rec: "Consider spline-based or periodic coordinate nets:", chips: ["KAN", "SIREN"] }
    ],
    headers: ["Model", "Small-to-Med Data", "Interpretability", "CPU Latency", "Best Role"],
    rows: [
      ["GBDT (non-NN)", "Strongest", "High (SHAP)", "Very fast", "Default tabular baseline"],
      ["MLP", "Moderate", "Low", "Very fast", "Neural baseline / multimodal head"],
      ["TabNet", "Weak-Mod", "Feature masks", "Moderate", "Large neural tabular pipelines"],
      ["KAN", "Strong (low-D)", "High (splines)", "Slow/param", "Scientific / symbolic fitting"]
    ]
  },
  timeseries: {
    steps: [
      { cond: "1. Short fixed windows or fast edge/ONNX classification", rec: "Avoid RNN overhead; use causal or 1D convolutions:", chips: ["1D CNN", "TCN"] },
      { cond: "2. Variable-length streaming with bounded state", rec: "Use gated recurrence or continuous-time closed-form models:", chips: ["GRU", "LSTM", "CfC"] },
      { cond: "3. Long-horizon multivariate forecasting", rec: "Patch-based transformers or periodicity-aware models:", chips: ["PatchTST", "TimesNet", "TFT"] },
      { cond: "4. Ultra-long 1D signals (10k+ steps)", rec: "Use linear-time state-space models:", chips: ["S4", "Mamba"] }
    ],
    headers: ["Model", "Parallel Train", "Memory Horizon", "Edge / CPU", "Best Role"],
    rows: [
      ["TCN", "Yes", "Finite (receptive field)", "Excellent", "Audio/sensor classification, streaming"],
      ["LSTM / GRU", "Limited", "Variable (gated)", "Good", "Stateful streaming, moderate sequences"],
      ["PatchTST", "Yes", "Long lookback", "Good", "Multivariate long-horizon forecasting"],
      ["TFT", "Partial", "Long + covariates", "Moderate", "Business forecasting w/ future knowns"]
    ]
  },
  vision: {
    steps: [
      { cond: "1. Mobile, Raspberry Pi, or tight latency budget", rec: "Use depthwise-separable CNNs or real-time detectors:", chips: ["MobileNet", "Modern YOLO", "DeepLabv3+"] },
      { cond: "2. General classification / transfer learning backbone", rec: "Start with pretrained modern CNNs or hierarchical ViTs:", chips: ["ConvNeXt", "ResNet", "Swin", "EfficientNet"] },
      { cond: "3. Frozen dense features or promptable segmentation", rec: "Leverage foundation vision encoders:", chips: ["DINOv2", "SAM", "CLIP"] },
      { cond: "4. Segmentation (biomedical, semantic, or instance)", rec: "Match the segmentation type: U-Net (biomedical), DeepLabv3+ (semantic), Mask R-CNN (instance):", chips: ["U-Net", "DeepLabv3+", "Mask R-CNN"] }
    ],
    headers: ["Model", "Data Efficiency", "Global Context", "Edge / CPU", "Best Role"],
    rows: [
      ["MobileNet", "High", "Local", "Excellent", "Mobile / NPU classification & backbone"],
      ["ConvNeXt / ResNet", "High", "Local-Wide", "Good", "General transfer learning"],
      ["Swin / ViT", "Needs pretrain", "Global", "Heavy", "High-res dense tasks & scaling"],
      ["Modern YOLO", "High", "Multi-scale", "Excellent", "Real-time object detection"]
    ]
  },
  audio: {
    steps: [
      { cond: "1. Lightweight audio/keyword classification on edge", rec: "Use mel-spectrograms + dilated causal convolutions:", chips: ["TCN", "1D CNN"] },
      { cond: "2. Production multilingual speech transcription (ASR)", rec: "Use pretrained encoder-decoder or convolution-attention ASR:", chips: ["Whisper", "Conformer"] },
      { cond: "3. Low-resource speech classification / emotion / fine-tuning", rec: "Fine-tune a self-supervised raw-waveform encoder:", chips: ["Wav2Vec 2.0"] },
      { cond: "4. Raw waveform generation / vocoding", rec: "Use causal dilated convs or modern flow/diffusion audio:", chips: ["WaveNet", "Flow Matching"] }
    ],
    headers: ["Model", "Input", "Pretraining", "Parallel Train", "CPU Deployment"],
    rows: [
      ["TCN", "Features / waveform", "Optional", "Yes", "Very practical"],
      ["LSTM / GRU", "Features / waveform", "Optional", "Limited", "Practical"],
      ["Conformer", "Spectrograms", "Common", "Yes", "Moderate (size-dependent)"],
      ["Wav2Vec 2.0", "Raw 16kHz audio", "Required", "Yes", "Heavy (quantize/distill)"]
    ]
  },
  nlp: {
    steps: [
      { cond: "1. Ultra-fast CPU text classification baseline", rec: "Start with subword n-gram averaging:", chips: ["FastText"] },
      { cond: "2. High-accuracy classification, NER, or cross-encoder reranking", rec: "Use bidirectional encoder-only Transformers (+ CRF for strict BIO tags):", chips: ["DeBERTa", "RoBERTa", "BERT", "CRF"] },
      { cond: "3. Text generation, reasoning, RAG, or tool calling", rec: "Use decoder-only LLMs (quantized locally or MoE/MLA on clusters):", chips: ["Modern Open-Weight LLMs", "MoE", "MLA"] },
      { cond: "4. Very long context with reduced KV-cache VRAM", rec: "Consider hybrid SSM-Transformers or linear attention:", chips: ["Jamba", "Gated DeltaNet", "Mamba-3"] }
    ],
    headers: ["Paradigm", "Direction", "KV-Cache Memory", "Best Role", "Avoid When"],
    rows: [
      ["Encoder (DeBERTa)", "Bidirectional", "N/A (no decode cache)", "Classify, NER, rerank", "Text generation"],
      ["Decoder (LLaMA/Qwen)", "Causal", "O(L · layers · n_kv · d_h · B)", "Generation, chat, code", "Sub-5ms CPU classify"],
      ["Enc-Dec (T5)", "Both", "Decoder layers only", "Translation, seq2seq", "Long-context chat"],
      ["Hybrid SSM (Jamba)", "Causal", "Bounded state for SSM layers; attention layers retain sequence-dependent KV cache", "Ultra-long context", "Tiny datasets"]
    ]
  },
  graph: {
    steps: [
      { cond: "1. Static node classification / link prediction baseline", rec: "Start with spectral/neighborhood message passing:", chips: ["GCN", "GAT"] },
      { cond: "2. Large or evolving graphs with unseen nodes at test time", rec: "Use inductive neighborhood sampling or temporal memory:", chips: ["GraphSAGE", "TGN"] },
      { cond: "3. Whole-graph classification (molecules, compounds)", rec: "Maximize structural expressivity or global node attention:", chips: ["GIN", "Graphormer"] },
      { cond: "4. Knowledge graphs (multi-relational) or 3D molecular geometry", rec: "Match relational edge types or 3D E(n) symmetries:", chips: ["R-GCN", "EGNN"] }
    ],
    headers: ["Model", "Inductive", "Edge Types / 3D", "Scale", "Best Role"],
    rows: [
      ["GCN", "Variant-dep", "Homogeneous", "Small-Med", "Semi-supervised node baseline"],
      ["GraphSAGE", "Yes", "Homogeneous", "Large", "Evolving / web-scale graphs"],
      ["GIN", "Yes", "Homogeneous", "Small-Med", "Whole-graph / molecular tasks"],
      ["TGN", "Yes", "Timestamped", "Streaming", "Fraud & dynamic interactions"]
    ]
  }
};

const coreMathCards = [
  {
    title: "Scaled Dot-Product Self-Attention",
    tag: "Transformer",
    eq: "Attn(Q, K, V) = softmax( (Q Kᵀ) / √d_k ) V\nQ = X W_Q,  K = X W_K,  V = X W_V",
    time: "Prefill: O(L² · d)\nDecode step: O(L · d)",
    space: "Attn matrix: O(L²) naive, O(L) w/ FlashAttn\nKV cache: O(L · n_layers · n_kv · d_h · B)",
    note: "Assumes sequence length L, model dim d, batch B. FlashAttention tiles Q/K/V in SRAM to avoid materializing the L×L matrix in HBM, while KV-cache memory still grows linearly with L."
  },
  {
    title: "Multi-Head Latent Attention (MLA)",
    tag: "DeepSeek-V2/V3",
    eq: "c_t^{KV} = W^{DKV} h_t   (d_c ≪ n_h · d_h)\nk_t^C = W^{UK} c_t^{KV},   v_t^C = W^{UV} c_t^{KV}\nCache only c_t^{KV} + decoupled RoPE key k_t^R",
    time: "Prefill: O(L² · d)\nDecode: absorbed W^{UK} into W_Q",
    space: "KV cache: O(L · n_layers · (d_c + d_R) · B)\n>90% smaller than standard MHA",
    note: "Compresses K and V jointly into a low-rank latent vector c_t^{KV} of dimension d_c. At inference, up-projection weights fold into Q and O projections so K/V never expand in cache."
  },
  {
    title: "1D / Dilated Causal Convolution (TCN)",
    tag: "CNN / TCN",
    eq: "y[t] = ∑_{i=0}^{k-1} w[i] · x[t - r · i]\nReceptive field R = 1 + ∑_l (k - 1) · r_l",
    time: "Train (full seq): O(L · k · d²)\nCached streaming step: O(k · d²)",
    space: "Train: O(L · d)\nStreaming ring buffer: O(R · d)",
    note: "Kernel size k, dilation factor r, channels d. Parallelizable across all L steps during training. Streaming inference is bounded per step only when caching the last R frames."
  },
  {
    title: "Gated Recurrence (LSTM / GRU)",
    tag: "RNN",
    eq: "c_t = f_t ⊙ c_{t-1} + i_t ⊙ g_t\nh_t = o_t ⊙ tanh(c_t)\n(f_t, i_t, o_t = σ(W [h_{t-1}, x_t] + b))",
    time: "Train: O(L · d²) sequential across L\nDecode step: O(d²)",
    space: "Train (BPTT): O(L · d)\nInference state: O(d) constant in L",
    note: "Additive cell-state path c_t mitigates (but does not eliminate) vanishing gradients. Sequential dependency h_{t-1} → h_t prevents parallelization across time during training."
  },
  {
    title: "Selective State-Space Model (Mamba)",
    tag: "SSM",
    eq: "h_t = Ā(x_t) h_{t-1} + B̄(x_t) x_t\ny_t = C(x_t) h_t\n(Δ_t, B_t, C_t projected from input x_t)",
    time: "Train: O(L · d · N) via parallel scan/SSD\nDecode step: O(d · N)",
    space: "Train: O(L · d)\nInference state: O(d · N) constant in L",
    note: "State dimension N (e.g., 16–128). Input-dependent discretization Δ_t lets the model selectively reset or retain state. Mamba-2/3 use chunk-wise matmuls (SSD) on tensor cores."
  },
  {
    title: "Diffusion (DDPM) vs Flow Matching",
    tag: "Generative",
    eq: "DDPM: L = E[ ‖ε - ε_θ(√ᾱ_t x_0 + √(1-ᾱ_t) ε, t)‖² ]\nFlow: x_t = (1-t)x_0 + t x_1\n      L = E[ ‖(x_1 - x_0) - v_θ(x_t, t)‖² ]",
    time: "Train step: O(F) (single forward/backward)\nSample: O(T_steps · F)",
    space: "Latent space (VAE): O(H/8 · W/8 · C)\nPixel space: O(H · W · C)",
    note: "F is denoiser cost (U-Net or DiT). Straight-line Flow Matching trajectories and Consistency Models cut T_steps from 50–1000 down to 1–20 steps."
  }
];
