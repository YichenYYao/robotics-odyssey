# Robotics & AI campus project evidence

These 640 × 360 images are downsized crops from actual project screenshots in the local `Robotics-AI-Project-Showcase` collection. They are used as kiosk screen textures and as preview images in each interactive campus lab panel; they are not generated illustrations.

| Campus site | Evidence source | Linked project report |
| --- | --- | --- |
| ROS 2 & Gazebo | `02-ros2-gazebo/autonomous-navigation/media/screenshots/05-goal-result.webp` | [Autonomous Navigation](https://github.com/YichenYYao/robotics-ai-project-showcase/tree/main/02-ros2-gazebo/autonomous-navigation) |
| MuJoCo | `01-mujoco/franka-panda-ik/media/screenshots/06-placement.webp` | [Franka Panda IK Pick & Place](https://github.com/YichenYYao/robotics-ai-project-showcase/tree/main/01-mujoco/franka-panda-ik) |
| Isaac Sim & Lab | `03-isaac-sim-lab/parallel-quadruped-rl/media/screenshots/07-go2-seed507-native-kit-step-125.webp` | [Go2 Policy Rollout](https://github.com/YichenYYao/robotics-ai-project-showcase/tree/main/03-isaac-sim-lab/parallel-quadruped-rl) |
| CARLA | `04-carla/lane-tracking/media/screenshots/01-frame-0008.webp` | [Lane Tracking](https://github.com/YichenYYao/robotics-ai-project-showcase/tree/main/04-carla/lane-tracking) |
| MATLAB & Control | `05-matlab-control/pid-vs-lqr/media/screenshots/01-system-overview.webp` | [PID vs LQR](https://github.com/YichenYYao/robotics-ai-project-showcase/tree/main/05-matlab-control/pid-vs-lqr) |
| Computer Vision | `06-computer-vision/yolo-bytetrack/media/screenshots/0220-tracked-frame.webp` | [YOLO + ByteTrack](https://github.com/YichenYYao/robotics-ai-project-showcase/tree/main/06-computer-vision/yolo-bytetrack) |
| Deep Learning & RL | `07-deep-learning-rl/ppo-cartpole/media/screenshots/04-trained-policy-midpoint.webp` | [PPO CartPole](https://github.com/YichenYYao/robotics-ai-project-showcase/tree/main/07-deep-learning-rl/ppo-cartpole) |
| LLM Lab | `08-llm-lab/qwen-lora/media/screenshots/02-training-loss.webp` | [Qwen LoRA](https://github.com/YichenYYao/robotics-ai-project-showcase/tree/main/08-llm-lab/qwen-lora) |
| AI Agents & RAG | `09-ai-agents-rag/engineering-document-rag/runs/gmu-reranker-v6/media/screenshots/07-evaluation.webp` | [Engineering Document RAG](https://github.com/YichenYYao/robotics-ai-project-showcase/tree/main/09-ai-agents-rag/engineering-document-rag) |
| Robot Learning & VLA | `10-robot-learning-vla/pusht-diffusion/media/screenshots/episode-3-frame-064.webp` | [Diffusion Policy PushT](https://github.com/YichenYYao/robotics-ai-project-showcase/tree/main/10-robot-learning-vla/pusht-diffusion) |
| AI Infrastructure | `11-ai-infrastructure/llm-quantization/media/screenshots/02-tokens-per-second.webp` | [LLM Quantization](https://github.com/YichenYYao/robotics-ai-project-showcase/tree/main/11-ai-infrastructure/llm-quantization) |

The projects and media are the site owner's own portfolio artifacts. Screens are modeled at approximately 4.8 m wide and 3.6 m tall. The existing 19–23 m plot radii, plot positions, and global 1.18 scene scale are unchanged. Kiosks are positioned just inside their own plot edges. Site labels and the minimap continue to use the existing viewport-aware placement and map-fit logic.

`tools/build-project-displays.py` creates each textured kiosk in Blender and exports a self-contained GLB. GLB geometry uses meters and Blender's glTF exporter coordinates. The screenshots are embedded in each GLB as materials.


Interactive lab controls use measured project data where available:

- `go2-rollout-samples.json` is a 5 Hz browser sample of the Isaac Lab Go2 evaluation trajectory (originally 50 Hz). It is a recorded rollout for inspection, not a new simulation run.
- `carla-lane-tracking-samples.json` is a 2 Hz sample of the CARLA lane tracking trajectory (originally 20 Hz); the scrubber plots vehicle path against recorded lane-center samples.
- `pid-vs-lqr-response.json` is sampled from the SciPy response CSV and includes metrics copied from the experiment metrics file. The panel toggles the measured controller response curves.
- The computer-vision confidence threshold filters the recorded frame-220 ByteTrack observation (track 34, confidence 0.813); it does not claim a new detector inference.
