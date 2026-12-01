const familyDefaults = {
  feedforward:  { input: "Feature vectors / tabular", output: "Logits / scalars", parallelTrain: "Yes" },
  convolutional:{ input: "2D/1D grids (images, signals)", output: "Logits / boxes / masks", parallelTrain: "Yes" },
  recurrent:    { input: "Ordered sequences", output: "Sequence / hidden states", parallelTrain: "Limited across time" },
  attention:    { input: "Token / patch sequences", output: "Embeddings / logits / tokens", parallelTrain: "Yes" },
  graph:        { input: "Graphs (nodes, edges)", output: "Node / edge / graph preds", parallelTrain: "Yes (mini-batch)" },
  generative:   { input: "Noise / conditioning", output: "Synthesized data / density", parallelTrain: "Yes" },
  statespace:   { input: "Long 1D / token sequences", output: "Sequence / tokens", parallelTrain: "Yes (scan / chunks)" },
  dynamical:    { input: "Continuous trajectories / coords", output: "States / fields", parallelTrain: "Varies (solver)" },
  spiking:      { input: "Event / spike trains", output: "Spike rates / classes", parallelTrain: "Limited (BPTT)" },
  spatial:      { input: "3D points / meshes / views", output: "3D boxes / masks / views", parallelTrain: "Yes" },
  reinforcement:{ input: "Env states / trajectories", output: "Actions / policy / values", parallelTrain: "Varies (rollouts)" },
  hybrid:       { input: "Multimodal / mixed inputs", output: "Task-specific outputs", parallelTrain: "Yes" }
};

const rawData = [
  // FEEDFORWARD
  {
    name: "Multi-Layer Perceptron", abbr: "MLP", family: "feedforward", kind: "family", maturity: "production",
    deploy: "edge-cpu", trainCost: "low", inferCost: "low",
    tasks: ["classification","regression"],
    bestFor: ["Tabular data", "Simple feature-based tasks", "Baseline for any problem"],
    avoid: ["Raw images", "Long sequences", "Graphs"],
    note: "Fully connected layers with nonlinear activations (e.g., ReLU, GELU). A universal function approximator and the simplest neural baseline—always benchmark an MLP (or GBDT on tabular data) before adopting heavier architectures.",
    blog: "https://en.wikipedia.org/wiki/Multilayer_perceptron"
  },
  {
    name: "Autoencoder", abbr: "AE", family: "feedforward", kind: "framework", maturity: "production",
    deploy: "edge-cpu", trainCost: "low", inferCost: "low",
    input: "Vectors / images", output: "Reconstructed input / latents",
    tasks: ["regression","classification"],
    bestFor: ["Dimensionality reduction", "Denoising", "Feature learning", "Candidate anomaly scoring"],
    avoid: ["Sharp generation (use diffusion)", "Uncalibrated anomaly detection"],
    note: "Encoder compresses input into a bottleneck and decoder reconstructs it. Reconstruction error can serve as an anomaly score, but requires threshold calibration and validation—high-capacity AEs can reconstruct out-of-distribution inputs surprisingly well.",
    blog: "https://lilianweng.github.io/posts/2018-08-12-vae/"
  },
  {
    name: "FastText", abbr: "FastText", family: "feedforward", kind: "model", maturity: "production",
    deploy: "edge-cpu", trainCost: "low", inferCost: "low",
    input: "Text (subword n-grams)", output: "Class logits / embeddings",
    tasks: ["classification","sequence"],
    bestFor: ["High-throughput text classification", "Subword-aware embeddings", "Low-resource languages", "CPU-only NLP"],
    avoid: ["Deep semantic reasoning", "Text generation"],
    note: "Shallow neural model averaging word and character n-gram embeddings. Trains in seconds on CPU, handles out-of-vocabulary words via subwords, and remains a strong production baseline for text classification.",
    paper: "https://arxiv.org/abs/1607.01759"
  },
  {
    name: "Siamese Network", abbr: "Siamese", family: "feedforward", kind: "framework", maturity: "production",
    deploy: "edge-cpu", trainCost: "low", inferCost: "low",
    input: "Input pairs", output: "Similarity / distance score",
    tasks: ["classification"],
    bestFor: ["Face verification", "Signature matching", "One-shot learning", "Similarity scoring"],
    avoid: ["Standard multi-class classification", "Tasks without paired labels"],
    note: "Two weight-shared encoders process paired inputs and compare embeddings via a distance metric (e.g., contrastive loss). Learns a similarity space rather than fixed class boundaries."
  },
  {
    name: "Triplet Network", abbr: "Triplet", family: "feedforward", kind: "framework", maturity: "production",
    deploy: "edge-cpu", trainCost: "medium", inferCost: "low",
    input: "Anchor / positive / negative triplets", output: "Metric embeddings",
    tasks: ["classification"],
    bestFor: ["Metric learning", "Retrieval", "Person re-identification"],
    avoid: ["Small batches without hard-negative mining", "Tasks without triplet structure"],
    note: "Trains embeddings so an anchor sits closer to a positive than a negative by a margin. Effective for retrieval, though training quality depends heavily on online hard-negative mining.",
    paper: "https://arxiv.org/abs/1503.03832"
  },
  {
    name: "HyperNetwork", abbr: "HyperNet", family: "feedforward", kind: "framework", maturity: "research",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "medium",
    input: "Task / context embeddings", output: "Weights of a target network",
    tasks: ["generation"],
    bestFor: ["Dynamic weight generation", "Task-conditioned adaptation", "Weight compression"],
    avoid: ["Standard classification/regression", "Latency-critical serving"],
    note: "A secondary network outputs the weights of a primary target network conditioned on input or task metadata, enabling dynamic parameter sharing and rapid adaptation.",
    paper: "https://arxiv.org/abs/1609.09106"
  },
  {
    name: "Kolmogorov-Arnold Network", abbr: "KAN", family: "feedforward", kind: "family", maturity: "research",
    deploy: "edge-cpu", trainCost: "medium", inferCost: "medium",
    tasks: ["classification","regression"],
    bestFor: ["Symbolic / scientific function fitting", "Low-dimensional interpretable regression", "Small-data physics"],
    avoid: ["Large-scale vision/NLP", "Throughput-critical production"],
    note: "Places learnable univariate activation functions (e.g., B-splines) on edges instead of fixed activations on nodes. Useful for compact scientific regression, though slower per parameter than standard MLPs.",
    paper: "https://arxiv.org/abs/2404.19756"
  },
  {
    name: "MLP-Mixer", abbr: "MLP-Mixer", family: "feedforward", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "low",
    input: "Image patches", output: "Class logits",
    tasks: ["classification"],
    bestFor: ["Vision without convolutions or attention", "Dense matrix-multiply hardware", "Large-scale pretraining"],
    avoid: ["Variable image resolutions (fixed patch count)", "Small datasets without pretraining"],
    note: "Alternates token-mixing MLPs across spatial patches and channel-mixing MLPs within patches. Demonstrated that neither convolutions nor self-attention are strictly required for competitive vision backbones.",
    paper: "https://arxiv.org/abs/2105.01601"
  },
  {
    name: "Sinusoidal Representation Network", abbr: "SIREN", family: "feedforward", kind: "model", maturity: "research",
    deploy: "edge-cpu", trainCost: "medium", inferCost: "low",
    input: "Continuous coordinates (x, y, z, t)", output: "Signal values / SDFs",
    tasks: ["regression","generation"],
    bestFor: ["Implicit neural representations", "High-frequency images/audio/3D SDFs", "Boundary-value PDEs"],
    avoid: ["Tabular classification", "Standard weight initializations (requires SIREN init)"],
    note: "Uses periodic sine activations in coordinate-based MLPs. Because derivatives of sines are sines, SIREN models fine high-frequency details and higher-order spatial derivatives cleanly.",
    paper: "https://arxiv.org/abs/2006.09661"
  },
  {
    name: "Deep Sets", abbr: "Deep Sets", family: "feedforward", kind: "framework", maturity: "production",
    deploy: "edge-cpu", trainCost: "low", inferCost: "low",
    input: "Unordered sets", output: "Set-level predictions",
    tasks: ["classification","regression"],
    bestFor: ["Unordered set inputs", "Multi-instance learning", "Population statistics", "Particle physics"],
    avoid: ["Ordered sequences", "Tasks needing pairwise element interactions (use Set Transformer)"],
    note: "Applies a shared MLP per element, aggregates with a permutation-invariant pool (sum/mean), then maps through a second MLP. Minimal, provably universal architecture for set functions.",
    paper: "https://arxiv.org/abs/1703.06114"
  },
  {
    name: "TabNet", abbr: "TabNet", family: "feedforward", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "medium", inferCost: "low",
    tasks: ["classification","regression"],
    bestFor: ["End-to-end neural tabular pipelines", "Instance-wise feature masks", "Self-supervised tabular pretraining"],
    avoid: ["Small tabular datasets (GBDTs like XGBoost/LightGBM usually win)", "Ultra-low latency CPU"],
    note: "Uses sequential sparsemax attention masks to select relevant tabular features at each decision step, mimicking tree-like splits while remaining end-to-end differentiable.",
    paper: "https://arxiv.org/abs/1908.07442"
  },
  {
    name: "Modern Hopfield Network", abbr: "Hopfield", family: "feedforward", kind: "framework", maturity: "research",
    deploy: "edge-cpu", trainCost: "low", inferCost: "low",
    input: "Query pattern + stored memory patterns", output: "Retrieved memory state",
    tasks: ["classification","sequence"],
    bestFor: ["Associative memory retrieval", "Multi-instance learning pooling", "Exponential pattern storage"],
    avoid: ["Drop-in replacement for a full Transformer (distinct from multi-layer sequence modeling)"],
    note: "Continuous-state associative memory whose single energy-minimization update rule is mathematically analogous to a single attention lookup. Distinct from full Transformer architectures, which add multi-head projections, FFNs, residuals, and positional structure.",
    paper: "https://arxiv.org/abs/2008.02217"
  },

  // CONVOLUTIONAL
  {
    name: "Convolutional Neural Network", abbr: "CNN (2D)", family: "convolutional", kind: "family", maturity: "production",
    deploy: "edge-cpu", trainCost: "low", inferCost: "low",
    tasks: ["classification","detection","segmentation"],
    bestFor: ["Image classification", "Object detection backbones", "Medical imaging", "Grid-structured data"],
    avoid: ["Global long-range dependencies without deep stacks", "Unstructured tabular/graph data"],
    note: "Uses local receptive fields and spatial weight sharing for translation-equivariant feature extraction. Strong inductive bias makes CNNs data-efficient and fast on edge and GPU hardware.",
    blog: "https://cs231n.github.io/convolutional-networks/"
  },
  {
    name: "1D Convolutional Network", abbr: "1D CNN", family: "convolutional", kind: "family", maturity: "production",
    deploy: "edge-cpu", trainCost: "low", inferCost: "low",
    input: "1D signals / time series", output: "Class logits / forecasts",
    tasks: ["classification","sequence","regression"],
    bestFor: ["Short time series", "Sensor & audio classification", "Fast sequence baseline"],
    avoid: ["Very long-range dependencies", "Autoregressive generation"],
    note: "Convolutions along a single temporal axis. Trains in parallel across time and often matches or outperforms RNNs on fixed-window signal classification with minimal inference overhead."
  },
  {
    name: "Temporal Convolutional Network", abbr: "TCN", family: "convolutional", kind: "family", maturity: "production",
    deploy: "edge-cpu", trainCost: "low", inferCost: "low",
    input: "1D sequences / waveforms", output: "Sequence / class predictions",
    tasks: ["classification","sequence","regression"],
    bestFor: ["Audio & sensor classification", "Time-series forecasting", "Parallelizable training", "Edge / ONNX streaming"],
    avoid: ["Tasks requiring unbounded memory beyond the receptive field", "Long-form autoregressive generation"],
    note: "Uses dilated causal convolutions to build a configurable finite receptive field (set by depth, kernel size, and dilation schedule) with fully parallel training. Handles variable-length sequences via padding/masking, and achieves bounded per-step streaming compute when implemented with cached convolution history.",
    paper: "https://arxiv.org/abs/1803.01271"
  },
  {
    name: "ResNet", abbr: "ResNet", family: "convolutional", kind: "model", maturity: "production",
    deploy: "edge-cpu", trainCost: "medium", inferCost: "low",
    input: "Images (2D)", output: "Class logits / feature maps",
    tasks: ["classification","detection"],
    bestFor: ["General-purpose vision backbone", "Transfer learning", "Reliable production baseline"],
    avoid: ["Ultra-constrained microcontrollers (use MobileNet)", "Non-grid data"],
    note: "Introduced identity skip connections (residual blocks) that mitigate gradient degradation and enable training of very deep CNNs. ResNet-50 and its modernised variants remain dependable transfer-learning backbones.",
    paper: "https://arxiv.org/abs/1512.03385"
  },
  {
    name: "EfficientNet", abbr: "EfficientNet", family: "convolutional", kind: "model", maturity: "production",
    deploy: "edge-cpu", trainCost: "medium", inferCost: "low",
    input: "Images (2D)", output: "Class logits / feature maps",
    tasks: ["classification","detection"],
    bestFor: ["Accuracy-per-FLOP vision", "Pretrained transfer learning", "Mobile-to-server scaling (B0–B7 / V2)"],
    avoid: ["Training from scratch on tiny datasets", "Hardware where depthwise convs are under-optimized"],
    note: "Uses compound scaling to jointly balance network depth, width, and input resolution atop MBConv blocks. EfficientNetV2 improves training speed and parameter efficiency with Fused-MBConv layers.",
    paper: "https://arxiv.org/abs/1905.11946"
  },
  {
    name: "MobileNet (V1–V3)", abbr: "MobileNet", family: "convolutional", kind: "model", maturity: "production",
    deploy: "edge-cpu", trainCost: "low", inferCost: "low",
    input: "Images (2D)", output: "Class logits / feature maps",
    tasks: ["classification","detection","segmentation"],
    bestFor: ["Mobile CPU / NPU deployment", "Embedded vision (Raspberry Pi, phones)", "Low-latency edge backbones"],
    avoid: ["Maximum ImageNet accuracy without latency constraints"],
    note: "Replaces standard convolutions with depthwise-separable convolutions and inverted residual bottlenecks (V2/V3) tuned via hardware-aware NAS. The default lightweight backbone for on-device vision.",
    paper: "https://arxiv.org/abs/1905.02244"
  },
  {
    name: "DenseNet", abbr: "DenseNet", family: "convolutional", kind: "model", maturity: "production",
    deploy: "edge-cpu", trainCost: "medium", inferCost: "low",
    input: "Images (2D)", output: "Class logits / feature maps",
    tasks: ["classification","segmentation"],
    bestFor: ["Medical imaging (CheXNet)", "Parameter-efficient feature reuse", "Small-to-medium vision datasets"],
    avoid: ["Memory-constrained training (concatenation grows activation RAM)", "Ultra-fast mobile inference"],
    note: "Connects every layer to every subsequent layer within a dense block via channel concatenation rather than addition. Strong gradient flow and parameter efficiency, at the cost of higher activation memory during training.",
    paper: "https://arxiv.org/abs/1608.06993"
  },
  {
    name: "U-Net", abbr: "U-Net", family: "convolutional", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "medium", inferCost: "medium",
    input: "Images / 2D-3D grids", output: "Pixel-wise masks / denoised grids",
    tasks: ["segmentation","detection"],
    bestFor: ["Medical image segmentation", "Semantic segmentation", "Image-to-image translation", "Diffusion denoiser"],
    avoid: ["Classification-only tasks", "Small datasets without augmentation"],
    note: "Symmetric encoder-decoder with skip connections concatenating high-resolution encoder features to the decoder. Preserves fine spatial boundaries; dominant in biomedical segmentation and classic latent diffusion denoisers.",
    paper: "https://arxiv.org/abs/1505.04597"
  },
  {
    name: "DeepLabv3+", abbr: "DeepLabv3+", family: "convolutional", kind: "model", maturity: "production",
    deploy: "edge-cpu", trainCost: "medium", inferCost: "low",
    input: "Images (2D)", output: "Semantic segmentation masks",
    tasks: ["segmentation"],
    bestFor: ["Semantic segmentation", "Multi-scale scene parsing", "Road / autonomous driving segmentation"],
    avoid: ["Instance segmentation (no per-object IDs)", "Tiny datasets without pretrained backbone"],
    note: "Combines Atrous Spatial Pyramid Pooling (ASPP) for multi-scale context with a lightweight decoder that sharpens object boundaries. Pairs cleanly with MobileNet backbones for edge segmentation.",
    paper: "https://arxiv.org/abs/1802.02611"
  },
  {
    name: "WaveNet", abbr: "WaveNet", family: "convolutional", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "high",
    input: "Raw audio waveforms / text cond", output: "Sample-by-sample audio",
    tasks: ["generation","sequence"],
    bestFor: ["Raw audio synthesis", "Text-to-speech vocoding", "Audio super-resolution"],
    avoid: ["Real-time generation without parallel distillation", "Non-audio tasks"],
    note: "Uses stacked dilated causal convolutions over raw waveforms. Produces natural speech but vanilla autoregressive sampling is slow (one sample per forward pass); inspired TCNs and parallel vocoders.",
    paper: "https://arxiv.org/abs/1609.03499"
  },
  {
    name: "YOLO (Original v1)", abbr: "YOLOv1", family: "convolutional", kind: "model", maturity: "production",
    deploy: "edge-cpu", trainCost: "medium", inferCost: "low",
    input: "Images (2D)", output: "Grid-based bounding boxes + classes",
    tasks: ["detection"],
    bestFor: ["Understanding single-stage detection", "Historical baseline for real-time object detection"],
    avoid: ["Modern production (use YOLOv8/11 or RT-DETR)", "Dense clusters of small objects"],
    note: "Reframed object detection as a single-pass regression problem over an S×S spatial grid, eliminating region proposals. Historically foundational, but superseded in accuracy and flexibility by modern anchor-free YOLO iterations.",
    paper: "https://arxiv.org/abs/1506.02640"
  },
  {
    name: "Modern YOLO (v8 / 11 / NAS)", abbr: "YOLO8/11", family: "convolutional", kind: "model", maturity: "production",
    deploy: "edge-cpu", trainCost: "medium", inferCost: "low",
    input: "Images / video frames", output: "Boxes, masks, or keypoints",
    tasks: ["detection","segmentation"],
    bestFor: ["Real-time production object detection", "Edge / TensorRT / ONNX deployment", "Video analytics"],
    avoid: ["Open-vocabulary detection without CLIP/VLM", "Extreme sub-pixel small-object precision"],
    note: "Modern anchor-free single-stage detectors (Ultralytics YOLOv8/11, Deci YOLO-NAS) with decoupled heads, CSP/C3k2 backbones, and multi-task support (detection, instance segmentation, pose). Separate engineering lineage from the 2015 YOLOv1 paper.",
    blog: "https://docs.ultralytics.com/models/yolo11/"
  },
  {
    name: "Faster R-CNN / Mask R-CNN", abbr: "R-CNN", family: "convolutional", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "medium",
    input: "Images (2D)", output: "Boxes + per-instance masks",
    tasks: ["detection","segmentation"],
    bestFor: ["High-precision object detection", "Instance segmentation (Mask R-CNN)", "Dense/small object scenes"],
    avoid: ["Ultra-low-latency edge video (two-stage overhead)", "Simple single-object localization"],
    note: "Two-stage detector: a Region Proposal Network (RPN) proposes candidate boxes, then RoIAlign extracts features to classify, refine boxes, and (in Mask R-CNN) predict per-instance binary masks.",
    paper: "https://arxiv.org/abs/1703.06870"
  },
  {
    name: "EfficientDet", abbr: "EfficientDet", family: "convolutional", kind: "model", maturity: "production",
    deploy: "edge-cpu", trainCost: "medium", inferCost: "low",
    input: "Images (2D)", output: "Multi-scale bounding boxes",
    tasks: ["detection"],
    bestFor: ["Multi-scale object detection", "Accuracy/FLOPs trade-off scaling", "Mobile deployment"],
    avoid: ["Non-grid data", "Pipelines needing simple Ultralytics-style tooling"],
    note: "Pairs an EfficientNet backbone with a BiFPN (bidirectional weighted feature pyramid network) to fuse multi-scale features efficiently across D0–D7 compute budgets.",
    paper: "https://arxiv.org/abs/1911.09070"
  },

  // RECURRENT
  {
    name: "Long Short-Term Memory", abbr: "LSTM", family: "recurrent", kind: "family", maturity: "production",
    deploy: "edge-cpu", trainCost: "medium", inferCost: "low",
    tasks: ["classification","sequence","regression"],
    bestFor: ["Variable-length sequences", "Streaming stateful inference", "Moderate-length time series"],
    avoid: ["Very long sequences (>1000 steps)", "Large-scale parallel training"],
    note: "Maintains a cell state regulated by input, forget, and output gates to mitigate (though not eliminate) vanishing gradients. Sequential step dependencies limit parallel training across time; ONNX export is supported when hidden/cell states are passed explicitly as graph I/O.",
    blog: "https://colah.github.io/posts/2015-08-Understanding-LSTMs/"
  },
  {
    name: "Gated Recurrent Unit", abbr: "GRU", family: "recurrent", kind: "family", maturity: "production",
    deploy: "edge-cpu", trainCost: "medium", inferCost: "low",
    tasks: ["classification","sequence","regression"],
    bestFor: ["Sequence modeling with tighter parameter budgets", "Smaller datasets", "Streaming state updates"],
    avoid: ["Very long sequences", "Large-scale parallel pretraining"],
    note: "Streamlined recurrent unit combining cell and hidden states with two gates (reset and update). Has fewer parameters than LSTM and often runs faster per step, though actual speedup varies by hardware and kernel implementation.",
    paper: "https://arxiv.org/abs/1406.1078"
  },
  {
    name: "Bidirectional LSTM / GRU", abbr: "BiLSTM", family: "recurrent", kind: "family", maturity: "production",
    deploy: "edge-cpu", trainCost: "medium", inferCost: "low",
    tasks: ["classification","sequence"],
    bestFor: ["Offline sequence tagging", "Named entity recognition", "Tasks where future context helps"],
    avoid: ["Real-time causal streaming", "Autoregressive generation"],
    note: "Runs two recurrent passes—forward and backward—and concatenates their hidden states at each step, giving full bidirectional context for offline sequence labeling."
  },
  {
    name: "Extended LSTM", abbr: "xLSTM", family: "recurrent", kind: "model", maturity: "research",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "low",
    parallelTrain: "Yes (mLSTM)",
    tasks: ["sequence","generation","classification"],
    bestFor: ["Linear-time language modeling", "Long-context streaming", "Modern RNN alternative to Transformers"],
    avoid: ["Tiny datasets (standard GRU/LSTM suffices)", "Exact needle-in-haystack recall"],
    note: "Modernises LSTM with exponential gating, normalisation, and two block types: sLSTM (scalar memory with state mixing) and mLSTM (parallelizable matrix memory). Scales competitively with Transformers and Mamba.",
    paper: "https://arxiv.org/abs/2405.04517"
  },
  {
    name: "Echo State Network", abbr: "ESN", family: "recurrent", kind: "model", maturity: "research",
    deploy: "edge-cpu", trainCost: "low", inferCost: "low",
    parallelTrain: "Readout only",
    tasks: ["regression","sequence","classification"],
    bestFor: ["Chaotic time-series forecasting", "Ultra-fast training (linear readout)", "Embedded/neuromorphic edge"],
    avoid: ["Deep hierarchical representation learning", "Complex NLP or vision"],
    note: "Reservoir computing architecture with a fixed, randomly connected recurrent hidden layer. Only the linear output weights are fitted (e.g., via ridge regression), avoiding backpropagation through time."
  },
  {
    name: "ELMo", abbr: "ELMo", family: "recurrent", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "medium",
    input: "Text tokens", output: "Contextual word vectors",
    tasks: ["classification","sequence"],
    bestFor: ["Historical contextual word embeddings", "Lightweight feature extraction"],
    avoid: ["Modern NLP production (superseded by BERT/DeBERTa)", "Text generation"],
    note: "Deep BiLSTM trained on a bidirectional language modeling objective to produce context-dependent word vectors. Largely superseded by Transformer encoders.",
    paper: "https://arxiv.org/abs/1802.05365"
  },

  // ATTENTION / TRANSFORMER
  {
    name: "Transformer (Encoder-Decoder)", abbr: "Transformer", family: "attention", kind: "family", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "medium",
    tasks: ["sequence","generation","classification"],
    bestFor: ["Machine translation", "Seq2seq tasks", "Summarization", "Document Q&A"],
    avoid: ["Small datasets without pretraining", "Ultra-constrained edge CPUs"],
    note: "Replaced recurrence with multi-head self-attention and cross-attention, enabling parallel training across sequence positions. Foundation for T5, BART, Whisper, and modern encoder/decoder variants.",
    paper: "https://arxiv.org/abs/1706.03762",
    blog: "https://jalammar.github.io/illustrated-transformer/"
  },
  {
    name: "Attention Residuals", abbr: "AttnRes / Block AttnRes", family: "attention", kind: "method", maturity: "research",
    deploy: "cluster", trainCost: "high", inferCost: "medium",
    tasks: ["sequence","generation","classification"],
    bestFor: ["Mitigating PreNorm dilution in deep LLMs", "Selective depth-wise feature retrieval", "Large-scale pretraining"],
    avoid: ["Shallow networks (<12 layers)", "Unmodified legacy inference runtimes"],
    note: "Replaces fixed additive residual accumulation with learned softmax attention over preceding layer outputs across depth—without inflating sequence KV cache. Block AttnRes groups layers into blocks to cut memory from O(Ld) to O(Nd)."
  },
  {
    name: "DeepCrossAttention", abbr: "DCA", family: "attention", kind: "method", maturity: "research",
    deploy: "cluster", trainCost: "high", inferCost: "medium",
    tasks: ["sequence","generation","classification"],
    bestFor: ["Faster convergence with fewer parameters", "Dynamic cross-layer residual routing", "Retrofitting with fine-tuning"],
    avoid: ["Zero-retraining drop-in deployment (requires continued fine-tuning)", "Tiny models"],
    note: "Replaces static residual streams with three independent Generalized Residual Networks (GRNs) per Transformer block, using learned input-dependent routing weights across preceding layer outputs.",
    paper: "https://arxiv.org/abs/2502.06785",
    blog: "https://research.google/blog/supercharging-transformer-residual-connections/"
  },
  {
    name: "Manifold-Constrained Hyper-Connections", abbr: "mHC", family: "attention", kind: "method", maturity: "research",
    deploy: "cluster", trainCost: "high", inferCost: "medium",
    tasks: ["sequence","generation","classification"],
    bestFor: ["Widened multi-stream residual pathways", "Stable large-scale LLM pretraining", "Higher expressivity at ~6–7% overhead"],
    avoid: ["Simple small networks", "Unconstrained Hyper-Connections at scale (unstable)"],
    note: "Expands the single residual stream into multiple parallel streams mixed by learnable matrices, projecting them onto the doubly stochastic manifold via Sinkhorn-Knopp to preserve identity-mapping stability at scale."
  },
  {
    name: "Multi-Head Latent Attention", abbr: "MLA", family: "attention", kind: "method", maturity: "production",
    deploy: "cluster", trainCost: "high", inferCost: "low",
    tasks: ["sequence","generation"],
    bestFor: ["Slashing LLM KV-cache memory (>90% reduction)", "High-concurrency long-context serving", "Frontier MoE LLMs"],
    avoid: ["Short single-batch tasks where GQA is simpler", "Small encoder-only classifiers"],
    note: "Compresses Keys and Values jointly into a low-rank latent vector cached at inference, absorbing projection matrices into query/output weights with decoupled RoPE keys. Dramatically reduces KV-cache VRAM.",
    paper: "https://arxiv.org/abs/2405.04434"
  },
  {
    name: "Native Sparse Attention", abbr: "NSA", family: "attention", kind: "method", maturity: "research",
    deploy: "cluster", trainCost: "high", inferCost: "medium",
    tasks: ["sequence","generation"],
    bestFor: ["End-to-end trainable 64k+ long context", "Fast prefill and decode on GPUs", "Long-chain reasoning models"],
    avoid: ["Short sequences (<4k tokens)", "Post-hoc inference-only pruning without retraining"],
    note: "Hardware-aligned sparse attention trained natively from scratch via three parallel branches: coarse compressed block tokens (global view), dynamically selected top-k fine blocks (needle recall), and a local sliding window.",
    paper: "https://arxiv.org/abs/2502.11089"
  },
  {
    name: "Byte Latent Transformer", abbr: "BLT", family: "attention", kind: "model", maturity: "research",
    deploy: "cluster", trainCost: "high", inferCost: "medium",
    input: "Raw UTF-8 byte stream", output: "Next-byte distribution",
    tasks: ["sequence","generation"],
    bestFor: ["Tokenizer-free raw byte modeling", "Noisy/multilingual/code text robustness", "Dynamic compute allocation"],
    avoid: ["Inference stacks requiring BPE vocabularies", "Tiny training budgets"],
    note: "Eliminates fixed BPE tokenizers by dynamically grouping raw bytes into variable-size patches based on next-byte entropy—spending more Transformer compute on high-entropy spans.",
    paper: "https://arxiv.org/abs/2412.09871"
  },
  {
    name: "BitNet b1.58", abbr: "BitNet 1.58-bit", family: "attention", kind: "model", maturity: "research",
    deploy: "edge-cpu", trainCost: "high", inferCost: "low",
    tasks: ["generation","sequence","classification"],
    bestFor: ["CPU-only and edge LLM inference", "Native ternary quantization-aware training", "Low-power deployments"],
    avoid: ["Post-training quantization of FP16 checkpoints (must train natively)", "Environments without ternary kernels"],
    note: "Trains linear weights natively in ternary {-1, 0, +1} (theoretical 1.58 bits/weight). Actual memory footprint and CPU speedups depend on weight packing, activation precision, scaling metadata, and specialized kernels (e.g., bitnet.cpp).",
    paper: "https://arxiv.org/abs/2402.17764"
  },
  {
    name: "BERT", abbr: "BERT", family: "attention", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "low",
    input: "Text tokens", output: "Contextual embeddings / logits",
    tasks: ["classification","sequence"],
    bestFor: ["Text classification", "Named entity recognition", "Sentence embeddings", "NLP transfer learning"],
    avoid: ["Autoregressive text generation", "Very long documents (>512 tokens)"],
    note: "Bidirectional Transformer encoder pretrained with masked language modeling. Fine-tune with a lightweight head; DistilBERT and MiniLM provide faster CPU-friendly distilled alternatives.",
    paper: "https://arxiv.org/abs/1810.04805",
    blog: "https://jalammar.github.io/illustrated-bert/"
  },
  {
    name: "RoBERTa", abbr: "RoBERTa", family: "attention", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "low",
    tasks: ["classification","sequence"],
    bestFor: ["High-performance NLU", "Fine-tuning on larger datasets", "Stronger drop-in for BERT"],
    avoid: ["Text generation", "Ultra-constrained edge CPUs"],
    note: "Optimised BERT training recipe using dynamic masking, larger batches, more data, and no next-sentence prediction. Consistently outperforms vanilla BERT on NLU benchmarks.",
    paper: "https://arxiv.org/abs/1907.11692"
  },
  {
    name: "ALBERT", abbr: "ALBERT", family: "attention", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "medium",
    tasks: ["classification","sequence"],
    bestFor: ["Memory-constrained parameter budgets", "Multi-task NLU"],
    avoid: ["Latency-critical inference (layer sharing saves RAM, not FLOPs)", "Generation"],
    note: "Factorises the embedding matrix and shares parameters across layers to shrink checkpoint size. Reduces parameter count sharply, though inference FLOPs remain similar to BERT.",
    paper: "https://arxiv.org/abs/1909.11942"
  },
  {
    name: "ELECTRA", abbr: "ELECTRA", family: "attention", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "medium", inferCost: "low",
    tasks: ["classification","sequence"],
    bestFor: ["Compute-efficient encoder pretraining", "Text classification", "Small-to-medium NLU"],
    avoid: ["Autoregressive generation"],
    note: "Trains a discriminator to detect replaced tokens generated by a small MLM rather than predicting masked tokens directly—more sample-efficient than BERT pretraining.",
    paper: "https://arxiv.org/abs/2003.10555"
  },
  {
    name: "DeBERTa", abbr: "DeBERTa", family: "attention", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "medium",
    tasks: ["classification","sequence"],
    bestFor: ["Top-tier NLU & reranking", "NLI / complex text classification", "Cross-encoder retrieval"],
    avoid: ["Ultra-low-latency CPU inference", "Text generation"],
    note: "Disentangled attention separates content and relative position vectors. DeBERTa-v3 (with ELECTRA-style pretraining) remains one of the strongest encoder-only backbones for classification and reranking.",
    paper: "https://arxiv.org/abs/2006.03654"
  },
  {
    name: "Efficient Long-Range Transformers", abbr: "Longformer / BigBird", family: "attention", kind: "family", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "medium",
    tasks: ["classification","sequence"],
    bestFor: ["Long documents (4k–16k tokens)", "Legal/medical text", "Long-document classification"],
    avoid: ["Short sequences (overkill)", "Modern >32k generation (use FlashAttention + RoPE/NSA)"],
    note: "Reduce attention complexity from O(n²) to O(n) via fixed sparse patterns (sliding windows + global/random tokens) so encoder models can process long documents.",
    paper: "https://arxiv.org/abs/2004.05150"
  },
  {
    name: "GPT-style (Decoder-Only)", abbr: "GPT", family: "attention", kind: "family", maturity: "production",
    deploy: "cluster", trainCost: "high", inferCost: "medium",
    tasks: ["generation","sequence","classification"],
    bestFor: ["Text generation", "Instruction following", "Reasoning", "Code generation"],
    avoid: ["Pure bidirectional embedding tasks without adaptation", "Tiny datasets without pretrained weights"],
    note: "Causal (left-to-right) self-attention with KV caching at decode time. Scales predictably with data and compute; the dominant paradigm for modern LLMs.",
    blog: "https://jalammar.github.io/illustrated-gpt2/"
  },
  {
    name: "Modern Open-Weight LLMs", abbr: "LLaMA / Mistral / Qwen / Phi", family: "attention", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "medium",
    tasks: ["generation","sequence"],
    bestFor: ["Local & self-hosted generation", "Domain fine-tuning (LoRA/QLoRA)", "Tool calling & RAG"],
    avoid: ["Serving unquantized >14B models on consumer GPUs", "Sub-10ms classification"],
    note: "Decoder-only LLMs with RoPE, GQA, and SwiGLU. Quantized 1B–8B GGUF variants run comfortably on consumer GPUs/CPUs via llama.cpp, while 70B+ models target clusters.",
    paper: "https://arxiv.org/abs/2407.21783"
  },
  {
    name: "Seq2Seq with Attention", abbr: "Seq2Seq+Attn", family: "attention", kind: "framework", maturity: "production",
    deploy: "edge-cpu", trainCost: "medium", inferCost: "low",
    parallelTrain: "Limited across time",
    tasks: ["sequence","generation"],
    bestFor: ["Understanding attention mechanics", "Lightweight pre-Transformer seq2seq"],
    avoid: ["Modern NLP production (use Transformer)", "Long-form generation"],
    note: "Encoder-decoder RNN augmented with additive (Bahdanau) or dot-product (Luong) attention over encoder states. Historical bridge between RNNs and Transformers.",
    paper: "https://arxiv.org/abs/1409.0473"
  },
  {
    name: "Vision Transformer", abbr: "ViT", family: "attention", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "medium",
    input: "Image patches", output: "Class logits / patch tokens",
    tasks: ["classification","detection","segmentation"],
    bestFor: ["Pretrained vision backbones", "Global image understanding", "Scaling with large datasets"],
    avoid: ["Training from scratch on small datasets without strong augmentation/distillation"],
    note: "Splits images into patches and processes them with a standard Transformer encoder. Lacks CNN translation/locality inductive bias, so data efficiency depends strongly on pretraining, augmentation, and model size.",
    paper: "https://arxiv.org/abs/2010.11929"
  },
  {
    name: "Swin Transformer", abbr: "Swin", family: "attention", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "medium",
    input: "Images (2D)", output: "Multi-scale feature maps",
    tasks: ["classification","detection","segmentation"],
    bestFor: ["High-resolution vision backbones", "Object detection & dense segmentation", "Multi-scale hierarchies"],
    avoid: ["Tiny datasets without pretraining", "Ultra-constrained microcontrollers"],
    note: "Computes self-attention inside local non-overlapping windows that shift across layers for cross-window mixing. Scales linearly in image size and produces hierarchical CNN-like feature maps.",
    paper: "https://arxiv.org/abs/2103.14030"
  },
  {
    name: "DINOv2", abbr: "DINOv2", family: "attention", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "medium",
    input: "Images (2D)", output: "Frozen global & dense patch features",
    tasks: ["classification","segmentation","detection"],
    bestFor: ["Frozen visual feature extraction", "Depth estimation & correspondence", "Linear probing & retrieval"],
    avoid: ["Text-prompted zero-shot classification (use CLIP/SigLIP; DINOv2 needs a probe or k-NN)"],
    note: "Self-supervised ViT trained via self-distillation without labels. Produces strong frozen global and dense patch features for retrieval, depth, and linear-probe classification—distinct from text-aligned zero-shot classifiers.",
    paper: "https://arxiv.org/abs/2304.07193"
  },
  {
    name: "Perceiver / Perceiver IO", abbr: "Perceiver IO", family: "attention", kind: "model", maturity: "research",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "medium",
    input: "Arbitrary raw multimodal arrays", output: "Queried arbitrary outputs",
    tasks: ["classification","regression","sequence","detection"],
    bestFor: ["Multimodal fusion (audio + video + text)", "Large raw inputs (pixels, point clouds)", "Flexible output queries"],
    avoid: ["Simple single-modality tasks", "Edge deployment"],
    note: "Cross-attends high-dimensional inputs into a compact fixed-size latent array, runs deep self-attention in latent space, and decodes via output queries—decoupling depth from input size.",
    paper: "https://arxiv.org/abs/2107.14795"
  },
  {
    name: "PatchTST", abbr: "PatchTST", family: "attention", kind: "model", maturity: "production",
    deploy: "edge-cpu", trainCost: "low", inferCost: "low",
    input: "Multivariate time series", output: "Multi-horizon forecasts",
    tasks: ["regression","sequence"],
    bestFor: ["Long-horizon multivariate forecasting", "Long lookback windows", "Self-supervised time-series pretraining"],
    avoid: ["Short irregular series", "Tasks dominated by cross-channel interactions"],
    note: "Segments time series into subseries patches and processes each channel independently with shared weights, cutting attention cost and beating point-wise time-series transformers.",
    paper: "https://arxiv.org/abs/2211.14730"
  },
  {
    name: "Titans / Test-Time Training", abbr: "Titans / TTT", family: "attention", kind: "method", maturity: "research",
    deploy: "cluster", trainCost: "high", inferCost: "medium",
    tasks: ["sequence","generation"],
    bestFor: ["Ultra-long context (millions of tokens)", "Online memory compression", "Streaming recall"],
    avoid: ["Short-context tasks", "Production stacks needing mature kernels"],
    note: "Replaces or augments fixed recurrent states with a neural memory module whose weights update at test time via gradient descent on incoming tokens/surprise.",
    paper: "https://arxiv.org/abs/2501.00663"
  },
  {
    name: "Temporal Fusion Transformer", abbr: "TFT", family: "attention", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "medium", inferCost: "low",
    input: "Static + past + known future covariates", output: "Quantile multi-horizon forecasts",
    tasks: ["regression","sequence"],
    bestFor: ["Multi-horizon business forecasting", "Mixed static/known-future covariates", "Variable-selection weights"],
    avoid: ["Simple univariate series (use ARIMA/ETS/PatchTST)", "Ultra-low-latency streaming"],
    note: "Combines LSTM encoders for local temporal processing with multi-head attention for long-term dependencies and gated variable-selection networks for mixed covariates.",
    paper: "https://arxiv.org/abs/1912.09363"
  },
  {
    name: "XLNet", abbr: "XLNet", family: "attention", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "medium",
    tasks: ["classification","sequence","generation"],
    bestFor: ["Historical NLU benchmark", "Permutation language modeling research"],
    avoid: ["Modern production (DeBERTa/RoBERTa are simpler and stronger)", "Edge deployment"],
    note: "Uses permutation language modeling to capture bidirectional context within an autoregressive formulation. Historically notable, though largely superseded by DeBERTa-v3.",
    paper: "https://arxiv.org/abs/1906.08237"
  },
  {
    name: "T5 & Flan-T5", abbr: "T5 / Flan-T5", family: "attention", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "medium",
    tasks: ["generation","sequence","classification"],
    bestFor: ["Unified text-to-text pipelines", "Instruction-tuned seq2seq (Flan-T5)", "Summarization & translation"],
    avoid: ["Non-NLP tasks", "Long-context chat (decoder-only LLMs dominate)"],
    note: "Frames every NLP task as text-to-text using an encoder-decoder Transformer. Flan-T5 adds instruction tuning for strong zero-shot generalization at compact sizes.",
    paper: "https://arxiv.org/abs/1910.10683"
  },
  {
    name: "DEtection TRansformer", abbr: "DETR / RT-DETR", family: "attention", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "medium",
    input: "Images (2D)", output: "Set of boxes + classes (no NMS)",
    tasks: ["detection","segmentation"],
    bestFor: ["Anchor-free, NMS-free object detection", "Panoptic segmentation", "Real-time end-to-end (RT-DETR)"],
    avoid: ["Vanilla DETR on small objects (use Deformable/RT-DETR)", "Tiny CPU-only edge"],
    note: "Formulates detection as direct set prediction with a Transformer encoder-decoder and bipartite matching loss. Deformable DETR and RT-DETR fix vanilla DETR's slow convergence and small-object weakness.",
    paper: "https://arxiv.org/abs/2005.12872"
  },
  {
    name: "Segment Anything Model", abbr: "SAM / SAM 2", family: "attention", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "medium",
    input: "Image/video + point/box/mask prompt", output: "Object segmentation masks",
    tasks: ["segmentation"],
    bestFor: ["Promptable zero-shot segmentation", "Interactive dataset labeling", "Video object tracking (SAM 2)"],
    avoid: ["Edge devices without MobileSAM", "Unprompted semantic class labeling (needs detector/CLIP)"],
    note: "Prompt-driven segmentation foundation model generalizing across domains without fine-tuning. SAM 2 adds streaming memory attention for real-time video segmentation.",
    paper: "https://arxiv.org/abs/2304.02643"
  },
  {
    name: "Retentive Network", abbr: "RetNet", family: "attention", kind: "model", maturity: "research",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "low",
    tasks: ["sequence","generation"],
    bestFor: ["Linear-time Transformer alternative", "Parallel training + O(1) recurrent decode"],
    avoid: ["Tasks where standard FlashAttention Transformers suffice"],
    note: "Replaces softmax attention with a multi-scale retention mechanism supporting parallel training, chunk-wise hybrid processing, and O(1) per-step recurrent inference.",
    paper: "https://arxiv.org/abs/2307.08621"
  },
  {
    name: "Whisper", abbr: "Whisper", family: "attention", kind: "model", maturity: "production",
    deploy: "edge-cpu", trainCost: "high", inferCost: "low",
    input: "Log-Mel audio spectrograms", output: "Transcribed / translated text",
    tasks: ["sequence","generation"],
    bestFor: ["Robust multilingual ASR", "Speech-to-English translation", "Local quantized transcription (whisper.cpp)"],
    avoid: ["Ultra-low-latency streaming without chunking", "Native speaker diarization"],
    note: "Encoder-decoder Transformer trained on 680k hours of weakly supervised multilingual audio. Small/base quantized variants run fast on CPU/edge via whisper.cpp.",
    paper: "https://arxiv.org/abs/2212.04356"
  },
  {
    name: "Wav2Vec 2.0 / HuBERT", abbr: "Wav2Vec 2.0", family: "attention", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "medium",
    input: "Raw 16kHz audio waveforms", output: "Contextual speech representations",
    tasks: ["sequence"],
    bestFor: ["Self-supervised speech encoders", "Low-resource ASR fine-tuning", "Speech emotion / audio classification"],
    avoid: ["Direct text generation without a CTC/decoder head", "Ultra-tiny edge CPUs"],
    note: "Learns speech representations by masking latent CNN features extracted from raw audio and solving a contrastive/clustering objective. Requires very little labeled audio for downstream fine-tuning.",
    paper: "https://arxiv.org/abs/2006.11477"
  },

  // GRAPH
  {
    name: "Graph Neural Network", abbr: "GNN", family: "graph", kind: "family", maturity: "production",
    deploy: "consumer-gpu", trainCost: "medium", inferCost: "low",
    tasks: ["classification","regression","detection"],
    bestFor: ["Molecular property prediction", "Social & transaction networks", "Relational / non-Euclidean data"],
    avoid: ["Grid data (use CNN)", "Pure sequences", "Web-scale graphs without neighbor sampling"],
    note: "Umbrella family (GCN, GAT, GraphSAGE, GIN) where nodes iteratively aggregate messages from neighbors. Best when relational topology carries signal that tabular features miss.",
    blog: "https://distill.pub/2021/gnn-intro/"
  },
  {
    name: "Graph Convolutional Network", abbr: "GCN", family: "graph", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "low", inferCost: "low",
    tasks: ["classification","regression"],
    bestFor: ["Node classification", "Link prediction", "Semi-supervised learning on graphs"],
    avoid: ["Very deep stacks (over-smoothing)", "Massive graphs without mini-batch/inductive sampling"],
    note: "Applies a first-order approximation of spectral graph convolution via normalized neighborhood averaging. Commonly used in transductive settings, though mini-batch and inductive variants exist.",
    paper: "https://arxiv.org/abs/1609.02907"
  },
  {
    name: "Graph Attention Network", abbr: "GAT", family: "graph", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "medium", inferCost: "low",
    tasks: ["classification","regression"],
    bestFor: ["Heterogeneous neighbor importance", "Inductive & transductive node classification"],
    avoid: ["Very dense graphs (edge attention overhead)", "Treating attention weights as guaranteed explanations"],
    note: "Learns per-edge attention weights over neighbors so more relevant nodes contribute more strongly. More expressive than uniform GCN averaging, though attention weights do not automatically provide faithful explanations.",
    paper: "https://arxiv.org/abs/1710.10903"
  },
  {
    name: "Graph Isomorphism Network", abbr: "GIN", family: "graph", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "low", inferCost: "low",
    tasks: ["classification","regression"],
    bestFor: ["Graph-level classification", "Molecular structure discrimination", "Maximum 1-WL message-passing expressivity"],
    avoid: ["Tasks where simple mean/max pooling suffices", "Very noisy node degrees"],
    note: "Uses injective sum aggregation followed by an MLP, matching the discriminative power of the 1-Weisfeiler-Lehman graph isomorphism test. Standard baseline for whole-graph classification.",
    paper: "https://arxiv.org/abs/1810.00826"
  },
  {
    name: "Graphormer / Graph Transformer", abbr: "Graphormer", family: "graph", kind: "model", maturity: "research",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "medium",
    tasks: ["classification","regression"],
    bestFor: ["Small-to-medium graphs needing global context", "Quantum chemistry & molecules", "Avoiding GNN over-smoothing"],
    avoid: ["Large graphs (O(N²) node attention)", "Edge deployment"],
    note: "Applies full Transformer self-attention over all nodes, injecting graph topology via centrality, shortest-path spatial, and edge encodings.",
    paper: "https://arxiv.org/abs/2106.05234"
  },
  {
    name: "Relational GCN", abbr: "R-GCN", family: "graph", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "medium", inferCost: "low",
    tasks: ["classification","regression"],
    bestFor: ["Knowledge graph completion", "Multi-relational link prediction", "Entity classification"],
    avoid: ["Homogeneous single-edge-type graphs", "Huge relation counts without basis decomposition"],
    note: "Extends GCN with relation-specific weight matrices for multi-relational graphs, using basis or block-diagonal decomposition to control parameter growth.",
    paper: "https://arxiv.org/abs/1703.06103"
  },
  {
    name: "Temporal Graph Network", abbr: "TGN", family: "graph", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "medium", inferCost: "low",
    tasks: ["classification","detection","sequence"],
    bestFor: ["Financial fraud detection", "Dynamic interaction graphs", "Future link prediction"],
    avoid: ["Static graphs", "Offline batch-only settings"],
    note: "Maintains per-node memory vectors updated continuously as timestamped edge events arrive, paired with temporal graph attention for evolving relational data.",
    paper: "https://arxiv.org/abs/2006.10637"
  },
  {
    name: "Conditional Random Field (Linear-Chain)", abbr: "CRF", family: "graph", kind: "framework", maturity: "production",
    deploy: "edge-cpu", trainCost: "low", inferCost: "low",
    input: "Per-step emission scores", output: "Globally consistent label sequence",
    tasks: ["classification","sequence"],
    bestFor: ["Named entity recognition (BIO tags)", "POS tagging", "Enforcing valid label transitions"],
    avoid: ["Standalone feature learning (pair with BiLSTM/Transformer)", "Independent per-step labels"],
    note: "Probabilistic graphical model scoring label transitions jointly with emission logits via Viterbi decoding. Commonly stacked as the final layer on neural sequence taggers."
  },
  {
    name: "GraphSAGE", abbr: "GraphSAGE", family: "graph", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "medium", inferCost: "low",
    tasks: ["classification","regression"],
    bestFor: ["Inductive node embeddings", "Large evolving graphs", "Recommendation systems"],
    avoid: ["Small static graphs where full-batch GCN suffices"],
    note: "Samples fixed-size local neighborhoods and learns inductive aggregator functions, enabling mini-batch training on large graphs and inference on unseen nodes.",
    paper: "https://arxiv.org/abs/1706.02216"
  },
  {
    name: "Equivariant GNN", abbr: "EGNN", family: "graph", kind: "model", maturity: "research",
    deploy: "consumer-gpu", trainCost: "medium", inferCost: "medium",
    input: "3D geometric graphs (coords + features)", output: "Equivariant coords / invariant props",
    tasks: ["classification","regression"],
    bestFor: ["Molecular dynamics", "3D geometry-sensitive tasks", "Physical simulations"],
    avoid: ["Graphs without 3D coordinates", "Standard topological classification"],
    note: "E(n)-equivariant graph neural network preserving rotational, translational, and reflection symmetries in 3D space without expensive spherical harmonics.",
    paper: "https://arxiv.org/abs/2102.09844"
  },

  // GENERATIVE
  {
    name: "Variational Autoencoder", abbr: "VAE", family: "generative", kind: "framework", maturity: "production",
    deploy: "consumer-gpu", trainCost: "medium", inferCost: "low",
    tasks: ["generation","regression"],
    bestFor: ["Latent compression (e.g., for Latent Diffusion)", "Smooth latent interpolation", "Semi-supervised learning"],
    avoid: ["Sharp photorealistic standalone image generation (use diffusion/flow matching)"],
    note: "Maps inputs to a regularized latent distribution (typically Gaussian) via an ELBO objective. Stable to train with smooth latents; widely used today as the perceptual tokenizer/compressor inside latent diffusion models.",
    paper: "https://arxiv.org/abs/1312.6114",
    blog: "https://lilianweng.github.io/posts/2018-08-12-vae/"
  },
  {
    name: "Generative Adversarial Network", abbr: "GAN", family: "generative", kind: "framework", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "low",
    tasks: ["generation"],
    bestFor: ["Single-step fast image synthesis", "Super-resolution & image-to-image", "Adversarial perceptual losses"],
    avoid: ["Training-stability-sensitive pipelines", "Discrete text generation"],
    note: "Generator and discriminator train in a minimax game. Produces fast, sharp single-pass outputs, though training can suffer from mode collapse and instability.",
    paper: "https://arxiv.org/abs/1406.2661"
  },
  {
    name: "Diffusion Models (DDPM / DDIM)", abbr: "DDPM / DDIM", family: "generative", kind: "framework", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "high",
    tasks: ["generation","regression"],
    bestFor: ["High-fidelity image/audio/protein synthesis", "Inpainting & editing", "Stable generative training"],
    avoid: ["Ultra-low-latency edge without distillation", "Discriminative tasks"],
    note: "DDPM defines a stochastic Markovian forward-noising and reverse-denoising chain; DDIM generalizes it to non-Markovian deterministic ODE trajectories for faster sampling. Modern systems (e.g., Stable Diffusion, Flux) pair this framework with VAE latent spaces and U-Net/DiT backbones.",
    paper: "https://arxiv.org/abs/2006.11239",
    blog: "https://lilianweng.github.io/posts/2021-07-11-diffusion-models/"
  },
  {
    name: "Large Language Diffusion Model", abbr: "LLaDA / dLLM", family: "generative", kind: "model", maturity: "research",
    deploy: "cluster", trainCost: "high", inferCost: "medium",
    input: "Masked token sequence", output: "Parallel unmasked text",
    tasks: ["generation","sequence"],
    bestFor: ["Parallel non-autoregressive text generation", "Bidirectional infilling & code editing", "Overcoming reversal curse"],
    avoid: ["Standard KV-cached streaming without block diffusion", "Edge CPUs"],
    note: "Replaces left-to-right next-token prediction with discrete masked diffusion over a bidirectional Transformer, iteratively unmasking tokens in parallel.",
    paper: "https://arxiv.org/abs/2502.09992"
  },
  {
    name: "Diffusion Transformer", abbr: "DiT", family: "generative", kind: "model", maturity: "production",
    deploy: "cluster", trainCost: "high", inferCost: "high",
    input: "Noisy latent patches + conditioning", output: "Denoised latent patches",
    tasks: ["generation"],
    bestFor: ["Scalable image & video generation", "High-resolution latent synthesis", "Replacing U-Net denoisers"],
    avoid: ["Low-VRAM edge inference", "Small datasets without pretraining"],
    note: "Replaces the convolutional U-Net denoiser in latent diffusion with a Vision Transformer conditioned via adaptive LayerNorm. Powers modern video and image generators (Sora, SD3, Flux).",
    paper: "https://arxiv.org/abs/2212.09748"
  },
  {
    name: "Flow Matching / Rectified Flow", abbr: "Flow Matching", family: "generative", kind: "framework", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "medium",
    tasks: ["generation"],
    bestFor: ["Few-step image/audio synthesis", "Straight-line ODE sampling", "Cleaner training than score diffusion"],
    avoid: ["Discrete token generation", "Edge devices without distillation"],
    note: "Regresses a velocity field transporting noise to data along straight linear paths rather than curved stochastic trajectories, cutting sampling steps while matching or beating DDPM quality.",
    paper: "https://arxiv.org/abs/2210.02747"
  },
  {
    name: "Consistency Models", abbr: "CM / LCM", family: "generative", kind: "framework", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "low",
    tasks: ["generation"],
    bestFor: ["1-to-4 step fast generation", "Interactive image editing", "Distilling heavy diffusion models"],
    avoid: ["Maximum sample diversity (slight trade-off vs 50-step diffusion)", "Non-generative tasks"],
    note: "Maps any noisy point along a diffusion ODE trajectory directly to the clean data origin in a single forward pass. Distilled variants (e.g., LCM) enable near real-time synthesis.",
    paper: "https://arxiv.org/abs/2303.01469"
  },
  {
    name: "Stable Diffusion (Latent Diffusion)", abbr: "SD / SDXL", family: "generative", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "medium",
    input: "Text prompt + noise latent", output: "Synthesized images",
    tasks: ["generation"],
    bestFor: ["Text-to-image generation", "Inpainting & img2img", "ControlNet / LoRA ecosystems"],
    avoid: ["Sub-second edge generation without LCM/Turbo distillation"],
    note: "Specific latent diffusion system running denoising inside a compressed VAE latent space rather than pixel space, dramatically reducing compute while enabling a vast open-source ecosystem.",
    paper: "https://arxiv.org/abs/2112.10752",
    blog: "https://jalammar.github.io/illustrated-stable-diffusion/"
  },
  {
    name: "Normalizing Flow", abbr: "Flow", family: "generative", kind: "framework", maturity: "production",
    deploy: "consumer-gpu", trainCost: "medium", inferCost: "medium",
    tasks: ["generation","regression"],
    bestFor: ["Exact log-likelihood estimation", "Density estimation", "Invertible transformations"],
    avoid: ["High-resolution image synthesis (invertibility constraints are costly)"],
    note: "Composes invertible transformations with tractable Jacobians to map a simple base distribution to data, yielding exact likelihoods and stable training.",
    blog: "https://lilianweng.github.io/posts/2018-10-13-flow-models/"
  },
  {
    name: "VQ-VAE / VQ-GAN", abbr: "VQ-VAE", family: "generative", kind: "framework", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "low",
    tasks: ["generation"],
    bestFor: ["Discrete visual/audio tokenization", "Preventing VAE posterior collapse", "Multimodal autoregressive models"],
    avoid: ["Continuous control tasks", "Tiny datasets"],
    note: "Quantizes encoder outputs to a learned discrete codebook; VQ-GAN adds perceptual and adversarial losses for sharp reconstructions. Key tokenizer for discrete multimodal LLMs.",
    paper: "https://arxiv.org/abs/1711.00937"
  },
  {
    name: "Energy-Based Model", abbr: "EBM", family: "generative", kind: "framework", maturity: "research",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "high",
    tasks: ["generation","detection"],
    bestFor: ["Out-of-distribution detection", "Compositional generation", "Unnormalized density modeling"],
    avoid: ["Fast sampling (requires MCMC / Langevin dynamics)", "Exact normalized likelihoods"],
    note: "Assigns a scalar energy to each input—low for plausible data, high for implausible—without needing a normalizing partition function. Supports composing constraints by summing energies.",
    paper: "https://arxiv.org/abs/2101.03288"
  },

  // STATE SPACE
  {
    name: "S4 / S4D", abbr: "S4", family: "statespace", kind: "model", maturity: "research",
    deploy: "consumer-gpu", trainCost: "medium", inferCost: "low",
    tasks: ["sequence","classification","regression"],
    bestFor: ["Very long sequences (10k+ steps)", "Raw audio", "Long-range 1D signals"],
    avoid: ["Short sequences (overhead not worth it)", "Small datasets"],
    note: "Discretizes continuous-time linear state spaces using HiPPO initialization, training as a global convolution and running recurrently at inference. Foundation for Mamba.",
    paper: "https://arxiv.org/abs/2111.00396",
    blog: "https://srush.github.io/annotated-s4/"
  },
  {
    name: "Mamba", abbr: "Mamba", family: "statespace", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "low",
    tasks: ["sequence","classification","generation"],
    bestFor: ["Long sequences", "Language modeling", "Audio & genomics", "Linear-time inference"],
    avoid: ["Small datasets", "Exact needle-in-haystack copying over huge spans"],
    note: "Makes state-space transition matrices input-dependent (selective) so the model filters or retains context dynamically while keeping O(n) scaling and constant decode memory.",
    paper: "https://arxiv.org/abs/2312.00752",
    blog: "https://newsletter.maartengrootendorst.com/p/a-visual-guide-to-mamba-and-state"
  },
  {
    name: "Mamba-2 (State Space Duality)", abbr: "Mamba-2 / SSD", family: "statespace", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "low",
    tasks: ["sequence","generation","classification"],
    bestFor: ["Tensor-core friendly SSM training", "Larger state dimensions", "Long-context LMs"],
    avoid: ["CPU-only edge without custom kernels", "Small datasets"],
    note: "Formalizes the duality between structured SSMs and masked linear attention, enabling block-wise matrix multiplications on GPU tensor cores—training 2–8× faster than Mamba-1.",
    paper: "https://arxiv.org/abs/2405.21060"
  },
  {
    name: "Mamba-3", abbr: "Mamba-3 / MIMO", family: "statespace", kind: "model", maturity: "research",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "low",
    tasks: ["sequence","generation","classification"],
    bestFor: ["Inference-efficient linear LMs", "State tracking & parity/arithmetic", "Matching Mamba-2 at half state size"],
    avoid: ["Legacy runtimes without Mamba-3 kernels", "Tiny datasets"],
    note: "Upgrades Mamba-2 with exponential-trapezoidal discretization, complex-valued (RoPE-like) state transitions for state tracking, and a MIMO formulation boosting decode FLOP utilization.",
    paper: "https://arxiv.org/abs/2603.15569"
  },
  {
    name: "Gated DeltaNet", abbr: "Gated DeltaNet", family: "statespace", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "low",
    tasks: ["sequence","generation","classification"],
    bestFor: ["In-context recall in linear-time models", "Hybrid linear-attention LLMs", "Long-context streaming"],
    avoid: ["Edge deployment without Triton/CUDA kernels", "Short fixed-window tasks"],
    note: "Combines Mamba-2's data-dependent decay (bulk memory erasure) with the delta rule (targeted key-value overwriting), sharply improving associative recall over pure SSMs.",
    paper: "https://arxiv.org/abs/2412.06464"
  },
  {
    name: "Hyena Hierarchy", abbr: "Hyena", family: "statespace", kind: "model", maturity: "research",
    deploy: "cluster", trainCost: "high", inferCost: "medium",
    tasks: ["sequence","generation","classification"],
    bestFor: ["Genomics / DNA sequences (1M+ tokens)", "Sub-quadratic sequence modeling", "Byte-level modeling"],
    avoid: ["Short text sequences (attention is simpler)", "Low-latency streaming without caching"],
    note: "Replaces self-attention with implicitly parameterized long convolutions (via FFTs) interleaved with data-controlled multiplicative gating.",
    paper: "https://arxiv.org/abs/2302.10866"
  },

  // DYNAMICAL
  {
    name: "Liquid Time-Constant Network", abbr: "LTC", family: "dynamical", kind: "model", maturity: "research",
    deploy: "edge-cpu", trainCost: "medium", inferCost: "medium",
    tasks: ["classification","regression","sequence"],
    bestFor: ["Irregular time series", "Compact control policies", "Continuous-time robotics"],
    avoid: ["Large-scale sequence pretraining", "Ultra-fast parallel training"],
    note: "Neurons evolve via continuous-time ODEs with input-dependent time constants, allowing very compact networks to model complex control dynamics.",
    paper: "https://arxiv.org/abs/2006.04439"
  },
  {
    name: "Closed-Form Continuous-Time", abbr: "CfC", family: "dynamical", kind: "model", maturity: "production",
    deploy: "edge-cpu", trainCost: "low", inferCost: "low",
    tasks: ["classification","regression","sequence"],
    bestFor: ["Edge deployment of LTC-style networks", "Irregular time series", "Clean ONNX export"],
    avoid: ["Tasks not needing continuous-time dynamics"],
    note: "Closed-form approximation of LTC dynamics that removes numerical ODE solvers from the forward pass, making continuous-time models fast and ONNX-exportable.",
    paper: "https://arxiv.org/abs/2106.13898"
  },
  {
    name: "Neural ODE", abbr: "NODE", family: "dynamical", kind: "framework", maturity: "research",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "high",
    tasks: ["regression","generation","sequence"],
    bestFor: ["Continuous-time dynamics modeling", "Latent trajectory modeling", "Continuous normalizing flows"],
    avoid: ["Hard real-time inference (adaptive ODE solver latency)", "Standard classification"],
    note: "Parameterizes the continuous derivative of hidden states with a neural network and integrates via an ODE solver, using the adjoint method for constant-memory backprop.",
    paper: "https://arxiv.org/abs/1806.07366"
  },
  {
    name: "Physics-Informed Neural Network", abbr: "PINN", family: "dynamical", kind: "framework", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "low",
    input: "Space-time coordinates (x, t)", output: "Physical field values",
    tasks: ["regression"],
    bestFor: ["Solving PDEs with scarce data", "Fluid dynamics & heat transfer", "Inverse physics problems"],
    avoid: ["Purely data-driven tasks without governing equations", "High-frequency chaotic PDEs"],
    note: "Embeds known differential equations and boundary conditions directly into the training loss via automatic differentiation, solving forward and inverse physics systems with sparse data."
  },
  {
    name: "Fourier Neural Operator", abbr: "FNO", family: "dynamical", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "low",
    input: "Discretized spatial/temporal fields", output: "Evolved physical fields",
    tasks: ["regression"],
    bestFor: ["Weather & climate surrogates (FourCastNet)", "Fast PDE solvers", "Zero-shot super-resolution"],
    avoid: ["Irregular non-grid meshes without graph variants", "Tabular data"],
    note: "Learns mappings between function spaces by parameterizing integral kernels in Fourier space, running orders of magnitude faster than numerical PDE solvers across resolutions.",
    paper: "https://arxiv.org/abs/2010.08895"
  },
  {
    name: "Deep Equilibrium Model", abbr: "DEQ", family: "dynamical", kind: "framework", maturity: "research",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "high",
    tasks: ["classification","sequence","regression"],
    bestFor: ["Constant O(1) training memory", "Implicit infinite-depth refinement", "Optical flow"],
    avoid: ["Hard real-time budgets (root-finding iterations vary)", "Simple tasks"],
    note: "Solves for the fixed-point equilibrium of a single weight-tied layer via root-finding and differentiates implicitly without storing intermediate activations.",
    paper: "https://arxiv.org/abs/1909.01377"
  },

  // SPIKING
  {
    name: "Spiking Neural Network", abbr: "SNN", family: "spiking", kind: "family", maturity: "research",
    deploy: "edge-cpu", trainCost: "high", inferCost: "low",
    tasks: ["classification","sequence"],
    bestFor: ["Neuromorphic chips (Loihi, TrueNorth)", "Ultra-low-power edge", "Event-camera streams"],
    avoid: ["Standard GPU production", "Tasks needing straightforward backprop"],
    note: "Neurons communicate via discrete binary spikes over time. Extremely energy-efficient on neuromorphic hardware, though training requires surrogate gradients or ANN-to-SNN conversion.",
    paper: "https://arxiv.org/abs/2109.12894"
  },
  {
    name: "Leaky Integrate-and-Fire", abbr: "LIF", family: "spiking", kind: "model", maturity: "research",
    deploy: "edge-cpu", trainCost: "medium", inferCost: "low",
    tasks: ["classification","sequence"],
    bestFor: ["Baseline spiking neuron dynamics", "Neuromorphic hardware simulation"],
    avoid: ["Complex biological bursting dynamics (use Izhikevich)"],
    note: "Standard spiking neuron building block: membrane potential integrates incoming spikes, leaks exponentially over time, and emits a spike upon crossing a threshold."
  },
  {
    name: "Spikformer", abbr: "Spikformer", family: "spiking", kind: "model", maturity: "research",
    deploy: "edge-cpu", trainCost: "high", inferCost: "low",
    tasks: ["classification","sequence"],
    bestFor: ["Event-camera vision", "Neuromorphic Transformer research", "Spike-driven attention"],
    avoid: ["Standard GPU production (regular ViT is faster on GPUs)"],
    note: "Adapts Transformer self-attention to binary spike trains without softmax or floating-point multiplications, replacing MACs with sparse accumulate operations.",
    paper: "https://arxiv.org/abs/2209.15425"
  },
  {
    name: "Izhikevich Neuron Network", abbr: "Izhikevich", family: "spiking", kind: "model", maturity: "research",
    deploy: "edge-cpu", trainCost: "medium", inferCost: "low",
    tasks: ["sequence","classification"],
    bestFor: ["Biologically realistic cortical simulation", "Bursting & chattering dynamics", "Computational neuroscience"],
    avoid: ["Standard deep learning benchmarks"],
    note: "Two-variable ODE spiking neuron reproducing diverse biological firing patterns (regular spiking, bursting, fast spiking) near the compute cost of LIF."
  },

  // SPATIAL / 3D
  {
    name: "PointNet", abbr: "PointNet", family: "spatial", kind: "model", maturity: "production",
    deploy: "edge-cpu", trainCost: "low", inferCost: "low",
    input: "Unordered 3D point clouds", output: "Class logits / per-point labels",
    tasks: ["classification","segmentation","detection"],
    bestFor: ["3D point cloud classification", "LiDAR baselines", "Robotics perception"],
    avoid: ["Dense voxel grids", "Fine local geometric detail (use PointNet++)"],
    note: "Processes unordered 3D points directly with shared MLPs and symmetric max-pooling for permutation invariance. Foundational for 3D learning, though it lacks local neighborhood hierarchy.",
    paper: "https://arxiv.org/abs/1612.00593"
  },
  {
    name: "PointNet++", abbr: "PointNet++", family: "spatial", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "medium", inferCost: "medium",
    input: "Unordered 3D point clouds", output: "3D classes / part segmentation",
    tasks: ["classification","segmentation","detection"],
    bestFor: ["3D point clouds with local structure", "Dense scene segmentation", "Autonomous perception"],
    avoid: ["Very sparse point clouds", "Ultra-tight embedded budgets"],
    note: "Applies PointNet hierarchically across nested local ball-query neighborhoods, capturing both fine local geometry and global shape context.",
    paper: "https://arxiv.org/abs/1706.02413"
  },
  {
    name: "PointPillars", abbr: "PointPillars", family: "spatial", kind: "model", maturity: "production",
    deploy: "edge-cpu", trainCost: "medium", inferCost: "low",
    input: "3D LiDAR point clouds", output: "3D oriented bounding boxes",
    tasks: ["detection"],
    bestFor: ["Real-time LiDAR 3D object detection", "Autonomous vehicles", "Embedded 3D perception"],
    avoid: ["Fine-grained 3D part segmentation", "Dense vertical overhang structures"],
    note: "Groups LiDAR points into vertical pillars, encodes them with a tiny PointNet into a 2D pseudo-image, and runs a fast 2D CNN detector—eliminating slow 3D convolutions.",
    paper: "https://arxiv.org/abs/1812.05784"
  },
  {
    name: "3D CNN", abbr: "3D-CNN", family: "spatial", kind: "family", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "medium",
    input: "3D volumes (CT/MRI, video clips)", output: "Class logits / 3D masks",
    tasks: ["classification","detection","segmentation"],
    bestFor: ["Volumetric medical imaging (CT/MRI)", "Short video action recognition"],
    avoid: ["Sparse 3D point clouds", "Very large volumes (O(d³) memory)"],
    note: "Extends 2D convolutions across a third spatial or temporal axis. Memory-heavy; inflated 2D architectures (I3D) are common for video."
  },
  {
    name: "MeshCNN", abbr: "MeshCNN", family: "spatial", kind: "model", maturity: "research",
    deploy: "consumer-gpu", trainCost: "medium", inferCost: "medium",
    input: "3D triangular meshes", output: "Shape classes / mesh segmentation",
    tasks: ["classification","segmentation"],
    bestFor: ["3D mesh segmentation", "CAD model understanding", "Shape analysis"],
    avoid: ["Raw point clouds (use PointNet)", "Voxel grids"],
    note: "Applies convolution and pooling directly on mesh edges rather than vertices, preserving intrinsic surface connectivity.",
    paper: "https://arxiv.org/abs/1809.05910"
  },
  {
    name: "Point Transformer", abbr: "PT", family: "spatial", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "medium",
    input: "3D point clouds", output: "3D classes / dense segmentation",
    tasks: ["classification","segmentation"],
    bestFor: ["High-accuracy 3D scene understanding", "Point cloud segmentation", "Autonomous driving"],
    avoid: ["Tiny point clouds (overkill)", "CPU-only embedded"],
    note: "Applies vector self-attention with 3D relative positional encoding over local point neighborhoods, achieving strong 3D segmentation and detection accuracy.",
    paper: "https://arxiv.org/abs/2012.09164"
  },
  {
    name: "BEVFormer", abbr: "BEVFormer", family: "spatial", kind: "model", maturity: "production",
    deploy: "cluster", trainCost: "high", inferCost: "high",
    input: "Multi-view camera video", output: "Bird's-eye-view 3D boxes & map",
    tasks: ["detection","segmentation"],
    bestFor: ["Multi-camera 3D perception", "Bird's-eye-view autonomous driving", "Spatiotemporal fusion"],
    avoid: ["Single static images", "Low-power edge devices"],
    note: "Projects multi-view camera feeds into a unified Bird's-Eye-View grid via spatial cross-attention and fuses history via temporal self-attention.",
    paper: "https://arxiv.org/abs/2203.17270"
  },
  {
    name: "DeepSDF", abbr: "DeepSDF", family: "spatial", kind: "model", maturity: "research",
    deploy: "consumer-gpu", trainCost: "medium", inferCost: "low",
    input: "3D coords + shape latent code", output: "Signed distance to surface",
    tasks: ["generation","regression"],
    bestFor: ["Continuous 3D shape representation", "3D shape completion & interpolation", "Watertight meshes"],
    avoid: ["View-dependent photorealistic lighting (use NeRF/3DGS)", "Open non-watertight surfaces"],
    note: "Auto-decoder MLP mapping 3D coordinates and a latent code to signed surface distance; meshes are extracted at arbitrary resolution via Marching Cubes.",
    paper: "https://arxiv.org/abs/1901.05103"
  },
  {
    name: "Neural Radiance Field", abbr: "NeRF", family: "spatial", kind: "framework", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "high",
    input: "3D coords + viewing direction", output: "Novel-view RGB + density",
    tasks: ["generation"],
    bestFor: ["Photorealistic novel-view synthesis", "3D scene reconstruction from posed photos"],
    avoid: ["Real-time rendering (use 3DGS)", "Dynamic scenes without extensions"],
    note: "Represents a 3D scene as a continuous coordinate MLP rendered via volumetric ray-marching. High visual fidelity, though vanilla per-scene training and rendering are slow.",
    paper: "https://arxiv.org/abs/2003.08934"
  },
  {
    name: "3D Gaussian Splatting", abbr: "3DGS", family: "spatial", kind: "framework", maturity: "production",
    deploy: "consumer-gpu", trainCost: "medium", inferCost: "low",
    input: "Posed multi-view images", output: "Real-time 3D Gaussian scene",
    tasks: ["generation"],
    bestFor: ["Real-time novel-view synthesis (100+ FPS)", "Replacing NeRF in production", "Interactive 3D capture"],
    avoid: ["Crisp CAD-like hard surface editing", "Very thin structures without anisotropic tuning"],
    note: "Optimizes millions of explicit 3D Gaussians rendered via differentiable tile-based rasterization, matching NeRF quality at real-time frame rates.",
    paper: "https://arxiv.org/abs/2308.04079"
  },
  {
    name: "Instant Neural Graphics Primitives", abbr: "Instant-NGP", family: "spatial", kind: "method", maturity: "production",
    deploy: "consumer-gpu", trainCost: "low", inferCost: "low",
    input: "3D/2D coordinates", output: "Fast radiance / SDF fields",
    tasks: ["generation"],
    bestFor: ["Seconds-long NeRF training", "Accelerating coordinate MLPs", "Interactive reconstruction"],
    avoid: ["CPU-only environments (relies on CUDA hash-grid kernels)"],
    note: "Pairs a learnable multi-resolution hash table with a tiny MLP, cutting NeRF training from hours to seconds.",
    paper: "https://arxiv.org/abs/2201.05989"
  },
  {
    name: "PlenOctrees", abbr: "PlenOctrees", family: "spatial", kind: "method", maturity: "research",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "low",
    input: "Trained NeRF", output: "Real-time octree-rendered views",
    tasks: ["generation"],
    bestFor: ["Fast inference of baked NeRFs", "Fixed-scene visualization"],
    avoid: ["Dynamic geometry", "Heavy view-dependent reflections"],
    note: "Bakes a trained NeRF into a sparse octree storing spherical harmonic coefficients for high-FPS rendering.",
    paper: "https://arxiv.org/abs/2103.14024"
  },
  {
    name: "PixelNeRF / MVSNeRF", abbr: "PixelNeRF", family: "spatial", kind: "model", maturity: "research",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "medium",
    input: "1–3 sparse views", output: "Generalizable novel views",
    tasks: ["generation"],
    bestFor: ["Few-shot novel-view synthesis", "Cross-scene generalization without per-scene optimization"],
    avoid: ["Peak photorealism (per-scene 3DGS/NeRF wins)"],
    note: "Conditions a NeRF on pixel-aligned 2D CNN features so a single model reconstructs novel views from sparse images without per-scene retraining.",
    paper: "https://arxiv.org/abs/2012.02190"
  },

  // REINFORCEMENT
  {
    name: "Deep Q-Network", abbr: "DQN", family: "reinforcement", kind: "method", maturity: "production",
    deploy: "consumer-gpu", trainCost: "medium", inferCost: "low",
    tasks: ["classification"],
    bestFor: ["Discrete action spaces", "Game playing (Atari)", "Simple value-based control"],
    avoid: ["Continuous action spaces", "High-dimensional actions"],
    note: "Approximates the Q-value function with a neural network stabilized by experience replay and target networks. Works well for small discrete action sets.",
    paper: "https://arxiv.org/abs/1312.5602"
  },
  {
    name: "Proximal Policy Optimization", abbr: "PPO", family: "reinforcement", kind: "method", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "low",
    tasks: ["regression"],
    bestFor: ["Continuous & discrete control", "Robotics simulators", "RLHF / general RL baseline"],
    avoid: ["Sample-efficiency-critical real-world tasks (use SAC or Dreamer)"],
    note: "On-policy actor-critic algorithm using a clipped surrogate objective to prevent destructive policy updates. Robust default RL baseline.",
    paper: "https://arxiv.org/abs/1707.06347",
    blog: "https://spinningup.openai.com/en/latest/algorithms/ppo.html"
  },
  {
    name: "Soft Actor-Critic", abbr: "SAC", family: "reinforcement", kind: "method", maturity: "production",
    deploy: "consumer-gpu", trainCost: "medium", inferCost: "low",
    tasks: ["regression"],
    bestFor: ["Continuous action spaces", "Sample-efficient robotics", "Exploration-heavy control"],
    avoid: ["Discrete action spaces (use DQN/PPO)"],
    note: "Off-policy actor-critic maximizing expected reward plus policy entropy. Much higher sample efficiency than PPO for continuous control.",
    paper: "https://arxiv.org/abs/1801.01290",
    blog: "https://spinningup.openai.com/en/latest/algorithms/sac.html"
  },
  {
    name: "MuZero", abbr: "MuZero", family: "reinforcement", kind: "method", maturity: "research",
    deploy: "cluster", trainCost: "high", inferCost: "high",
    tasks: ["classification","sequence"],
    bestFor: ["Complex planning without known rules", "Board/video games", "Systems optimization"],
    avoid: ["Simple reactive control (MCTS overhead)", "Tight inference latency"],
    note: "Learns a latent dynamics model predicting only value, policy, and reward—never reconstructing raw observations—then plans via Monte Carlo Tree Search.",
    paper: "https://arxiv.org/abs/1911.08265"
  },
  {
    name: "DreamerV3", abbr: "DreamerV3", family: "reinforcement", kind: "method", maturity: "research",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "low",
    tasks: ["regression","generation","sequence"],
    bestFor: ["Sample-efficient visual RL", "Diverse domains with fixed hyperparameters", "Sparse rewards"],
    avoid: ["Ultra-fast cheap simulators where PPO scales better"],
    note: "Model-based RL agent learning a recurrent state-space world model (RSSM) and training its actor-critic inside imagined latent rollouts.",
    paper: "https://arxiv.org/abs/2301.04104"
  },
  {
    name: "Decision Transformer", abbr: "DT", family: "reinforcement", kind: "method", maturity: "research",
    deploy: "consumer-gpu", trainCost: "medium", inferCost: "low",
    parallelTrain: "Yes",
    tasks: ["sequence","regression"],
    bestFor: ["Offline RL from logged trajectories", "Return-conditioned control", "Avoiding unstable TD backups"],
    avoid: ["Online exploration from scratch", "Highly stochastic environments"],
    note: "Reframes offline RL as causal sequence modeling: feeds desired return-to-go, states, and actions into a decoder Transformer to predict the next action.",
    paper: "https://arxiv.org/abs/2106.01345"
  },
  {
    name: "Group Relative Policy Optimization", abbr: "GRPO", family: "reinforcement", kind: "method", maturity: "production",
    deploy: "cluster", trainCost: "high", inferCost: "low",
    tasks: ["generation","sequence"],
    bestFor: ["LLM reasoning & math/code RL", "Verifiable-reward post-training", "Memory-efficient PPO alternative"],
    avoid: ["Single-sample online robotics", "Tasks without verifiable/rubric rewards"],
    note: "RL optimization method that drops PPO's separate critic network by sampling a group of outputs per prompt and normalizing rewards against the group mean.",
    paper: "https://arxiv.org/abs/2402.03300"
  },

  // HYBRID / SPECIALIZED
  {
    name: "Capsule Network", abbr: "CapsNet", family: "hybrid", kind: "model", maturity: "research",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "medium",
    tasks: ["classification","detection"],
    bestFor: ["Pose-equivariant recognition research", "Part-whole spatial hierarchy studies"],
    avoid: ["Large-scale production vision (CNNs/ViTs scale far better)"],
    note: "Groups neurons into vector capsules using routing-by-agreement instead of pooling to preserve spatial pose hierarchies. Has not scaled competitively on large vision benchmarks.",
    paper: "https://arxiv.org/abs/1710.09829"
  },
  {
    name: "Mixture of Experts", abbr: "MoE", family: "hybrid", kind: "framework", maturity: "production",
    deploy: "cluster", trainCost: "high", inferCost: "medium",
    tasks: ["classification","generation","sequence"],
    bestFor: ["Scaling LLM capacity sparsely", "High-throughput serving", "Multi-domain specialization"],
    avoid: ["Small models", "VRAM-starved single-GPU setups (all experts must fit in memory)"],
    note: "A router activates only a small subset of expert FFN sub-networks per token, decoupling total parameter count from per-token FLOPs. Powers Mixtral, DeepSeek, and frontier LLMs.",
    paper: "https://arxiv.org/abs/2401.04088",
    blog: "https://huggingface.co/blog/moe"
  },
  {
    name: "Jamba / Hybrid SSM-Transformer", abbr: "Jamba / Kimi Linear", family: "hybrid", kind: "model", maturity: "production",
    deploy: "cluster", trainCost: "high", inferCost: "low",
    tasks: ["sequence","generation"],
    bestFor: ["Long-context serving with tiny KV cache", "High-throughput LLMs", "Recall + linear speed"],
    avoid: ["Small-scale experiments", "Simple classification"],
    note: "Interleaves linear-time layers (Mamba or Gated DeltaNet) with periodic Transformer attention layers (and MoE blocks) to slash KV-cache memory while preserving sharp recall.",
    paper: "https://arxiv.org/abs/2408.12570"
  },
  {
    name: "Joint Embedding Predictive Architecture", abbr: "I-JEPA / V-JEPA", family: "hybrid", kind: "framework", maturity: "research",
    deploy: "cluster", trainCost: "high", inferCost: "medium",
    input: "Masked images / video", output: "Abstract semantic embeddings",
    tasks: ["classification","sequence","regression"],
    bestFor: ["Self-supervised visual/video pretraining", "World modeling without pixel reconstruction"],
    avoid: ["Direct image/video generation", "Small datasets without unlabeled pretraining corpus"],
    note: "Predicts masked target regions in abstract embedding space rather than pixel space, ignoring unpredictable low-level detail for faster semantic representation learning.",
    paper: "https://arxiv.org/abs/2301.08243"
  },
  {
    name: "Vision-Language Model (LLaVA-style)", abbr: "VLM", family: "hybrid", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "medium",
    input: "Images / video + text prompts", output: "Generated text / structured JSON",
    tasks: ["generation","classification","detection"],
    bestFor: ["Visual QA & document OCR", "GUI/screen understanding", "Multimodal reasoning"],
    avoid: ["Sub-10ms edge object detection (use YOLO)", "Pixel-exact segmentation"],
    note: "Connects a pretrained vision encoder (e.g., SigLIP/ViT) to an LLM via a projection adapter, feeding visual tokens alongside text. Compact 2B–4B VLMs run locally.",
    paper: "https://arxiv.org/abs/2304.08485"
  },
  {
    name: "ControlNet", abbr: "ControlNet", family: "hybrid", kind: "method", maturity: "production",
    deploy: "consumer-gpu", trainCost: "medium", inferCost: "medium",
    input: "Prompt + spatial map (pose/depth/edge)", output: "Spatially guided images",
    tasks: ["generation"],
    bestFor: ["Spatially conditioned diffusion", "Pose, depth, Canny edge & layout control"],
    avoid: ["Unconditioned generation", "Text-only prompts"],
    note: "Clones a pretrained diffusion encoder connected via zero-initialized convolutions so spatial control maps steer generation without corrupting pretrained weights.",
    paper: "https://arxiv.org/abs/2302.05543"
  },
  {
    name: "CLIP / SigLIP", abbr: "CLIP", family: "hybrid", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "low",
    input: "Images + text captions", output: "Aligned multimodal embeddings",
    tasks: ["classification","detection","segmentation"],
    bestFor: ["Zero-shot image classification", "Image-text retrieval", "VLM vision encoders"],
    avoid: ["Pixel-level segmentation alone", "Tasks without text descriptions"],
    note: "Dual-encoder model aligning image and text embeddings via contrastive learning (SigLIP uses pairwise sigmoid loss). Enables open-vocabulary classification without retraining.",
    paper: "https://arxiv.org/abs/2103.00020"
  },
  {
    name: "Conformer", abbr: "Conformer", family: "hybrid", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "medium",
    input: "Audio spectrograms", output: "Speech transcripts / features",
    tasks: ["sequence"],
    bestFor: ["Speech recognition (ASR)", "Audio understanding", "Local + global sequence context"],
    avoid: ["Pure vision tasks", "Standard NLP"],
    note: "Interleaves depthwise convolution modules with multi-head self-attention blocks to capture both local acoustic patterns and global context for state-of-the-art ASR.",
    paper: "https://arxiv.org/abs/2005.08100"
  },
  {
    name: "RWKV", abbr: "RWKV", family: "hybrid", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "low",
    tasks: ["sequence","generation"],
    bestFor: ["Linear-time LLM inference", "Constant-memory long context", "Open-source RNN-Transformer hybrid"],
    avoid: ["Bidirectional tasks (causal by default)"],
    note: "Reframes attention into a linear-complexity recurrent formulation supporting parallel training and O(1) memory per decode step.",
    paper: "https://arxiv.org/abs/2305.13048"
  },
  {
    name: "Neural Circuit Policy", abbr: "NCP", family: "hybrid", kind: "model", maturity: "research",
    deploy: "edge-cpu", trainCost: "low", inferCost: "low",
    tasks: ["regression","sequence","classification"],
    bestFor: ["Compact robot control", "Interpretable sparse wiring", "Ultra-small parameter budgets"],
    avoid: ["High-capacity NLP or vision tasks"],
    note: "Sparse wiring topology inspired by the C. elegans nervous system, often paired with CfC/LTC neurons for compact, inspectable control policies."
  },
  {
    name: "ConvNeXt / CvT", abbr: "ConvNeXt", family: "hybrid", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "high", inferCost: "low",
    input: "Images (2D)", output: "Class logits / feature maps",
    tasks: ["classification","detection","segmentation"],
    bestFor: ["Modern pure-CNN backbone rivaling Swin/ViT", "Vision tasks needing local inductive bias"],
    avoid: ["Simple tasks where ResNet/MobileNet suffices"],
    note: "ConvNeXt modernizes ResNet with Transformer design choices (7×7 depthwise kernels, LayerNorm, GELU, inverted bottlenecks), matching Swin Transformer accuracy with pure convolutions.",
    paper: "https://arxiv.org/abs/2201.03545"
  },
  {
    name: "TimesNet", abbr: "TimesNet", family: "hybrid", kind: "model", maturity: "production",
    deploy: "consumer-gpu", trainCost: "medium", inferCost: "low",
    input: "Periodic 1D time series", output: "Forecasts / anomalies / classes",
    tasks: ["regression","sequence","classification"],
    bestFor: ["Periodic time series", "Multi-period traffic/weather/energy forecasting"],
    avoid: ["Aperiodic signals", "Raw audio"],
    note: "Folds 1D time series into 2D tensors along FFT-discovered periods and applies 2D vision backbones to model intra-period and inter-period variations simultaneously.",
    paper: "https://arxiv.org/abs/2210.02186"
  },
  {
    name: "Neural Architecture Search", abbr: "NAS", family: "hybrid", kind: "method", maturity: "production",
    deploy: "cluster", trainCost: "high", inferCost: "low",
    input: "Search space + hardware target", output: "Optimized neural architecture",
    tasks: ["classification","detection","segmentation"],
    bestFor: ["Hardware-aware model design", "Discovering edge-optimal backbones (MobileNetV3, EfficientNet)"],
    avoid: ["Quick prototyping (high search cost)", "Standard problems with strong off-the-shelf models"],
    note: "Optimization methodology (RL, evolution, or differentiable search) for automatically discovering architectures tailored to accuracy and latency constraints.",
    paper: "https://arxiv.org/abs/1808.05377"
  }
];

const data = rawData.map(d => ({ ...familyDefaults[d.family], ...d }));
