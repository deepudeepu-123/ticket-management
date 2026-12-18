import User from "../models/User.js";

export const getAllAgents = async (req, res) => {
  try {
    const agents = await User.find({ role: "agent" })
      .select("name email");

    return res.status(200).json({
      success: true,
      count: agents.length,
      data: agents
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch agents"
    });
  }
};