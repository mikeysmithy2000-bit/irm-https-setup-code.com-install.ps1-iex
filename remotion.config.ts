import { Config } from "@remotion/cli/config";

// Render settings. CLI flags (e.g. --crf) still override these.
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setConcurrency(null); // let Remotion pick based on cores
