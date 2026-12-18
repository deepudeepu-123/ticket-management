import Comment from "../models/Comment.js";
import Ticket from "../models/Ticket.js";

export const addComment = async (req, res) => {
  try {
    const { ticketId } = req.params;
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment message is required"
      });
    }

    const ticket = await Ticket.findById(ticketId);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found"
      });
    }

    // Check ticket access
    const isAdmin = req.user.role === "admin";
    const isOwner =
      ticket.createdBy.toString() === req.user._id.toString();
    const isAssignedAgent =
      ticket.assignedTo?.toString() === req.user._id.toString();

    if (!isAdmin && !isOwner && !isAssignedAgent) {
      return res.status(403).json({
        success: false,
        message: "You cannot comment on this ticket"
      });
    }

    if (ticket.status === "closed") {
      return res.status(400).json({
        success: false,
        message: "Cannot comment on a closed ticket"
      });
    }

    const comment = await Comment.create({
      ticket: ticketId,
      user: req.user._id,
      message: message.trim()
    });

    return res.status(201).json({
      success: true,
      message: "Comment added successfully",
      data: comment
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to add comment"
    });
  }
};

export const getTicketComments = async (req, res) => {
  try {
    const { ticketId } = req.params;

    const ticket = await Ticket.findById(ticketId);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found"
      });
    }

    // Check whether user can access this ticket
    const isAdmin = req.user.role === "admin";

    const isOwner =
      ticket.createdBy.toString() === req.user._id.toString();

    const isAssignedAgent =
      ticket.assignedTo?.toString() === req.user._id.toString();

    if (!isAdmin && !isOwner && !isAssignedAgent) {
      return res.status(403).json({
        success: false,
        message: "You cannot view these comments"
      });
    }

    const comments = await Comment.find({ ticket: ticketId })
      .populate("user", "name email")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      count: comments.length,
      data: comments
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch comments"
    });
  }
};