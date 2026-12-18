import Ticket from "../models/Ticket.js";
import User from "../models/User.js";
import mongoose from "mongoose";

// GET ALL TICKETS
export const getAllTickets = async (req, res) => {
  try {
    const {
      status,
      priority,
      search,
      page = 1,
      limit = 10
    } = req.query;

    // Role-based filtering
    let filter = {};

    if (req.user.role === "customer") {
      filter.createdBy = req.user._id;
    } else if (req.user.role === "agent") {
      filter.assignedTo = req.user._id;
    }

    // Status filter
    if (status) {
      filter.status = status;
    }

    // Priority filter
    if (priority) {
      filter.priority = priority;
    }

    // Search by title
    if (search) {
      filter.title = {
        $regex: search,
        $options: "i"
      };
    }

    // Pagination
    const pageNumber = Math.max(1, Number(page) || 1);
    const limitNumber = Math.min(
      100,
      Math.max(1, Number(limit) || 10)
    );

    const skip = (pageNumber - 1) * limitNumber;

    const totalTickets = await Ticket.countDocuments(filter);

    const tickets = await Ticket.find(filter)
      .populate("createdBy", "name email")
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNumber);

    return res.status(200).json({
      success: true,
      pagination: {
        totalTickets,
        currentPage: pageNumber,
        totalPages: Math.ceil(totalTickets / limitNumber),
        limit: limitNumber
      },
      data: tickets
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch tickets"
    });
  }
};


// CREATE TICKET
export const createTicket = async (req, res) => {
  try {
    const { title, description, category, priority } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: "Title and description are required"
      });
    }

    const ticket = await Ticket.create({
      title,
      description,
      category,
      priority,
      createdBy: req.user._id
    });

    return res.status(201).json({
      success: true,
      message: "Ticket created successfully",
      data: ticket
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create ticket"
    });
  }
};

export const assignTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const { agentId } = req.body || {};

    if (agentId === undefined || (agentId !== null && agentId !== "" && typeof agentId !== "string")) {
      return res.status(400).json({
        success: false,
        message: "A valid agent ID or null is required"
      });
    }

    const ticket = await Ticket.findById(id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found"
      });
    }

    if (agentId === null || agentId === "") {
      ticket.assignedTo = null;
    } else {
      if (!mongoose.Types.ObjectId.isValid(agentId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid agent ID"
        });
      }

      const agent = await User.findOne({ _id: agentId, role: "agent" }).select("_id");

      if (!agent) {
        return res.status(404).json({
          success: false,
          message: "Agent not found"
        });
      }

      ticket.assignedTo = agent._id;
    }

    await ticket.save();
    await ticket.populate("createdBy", "name email");
    await ticket.populate("assignedTo", "name email");

    return res.status(200).json({
      success: true,
      message: agentId === null || agentId === "" ? "Ticket unassigned successfully" : "Ticket assigned successfully",
      data: ticket
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to assign ticket"
    });
  }
};


// UPDATE TICKET STATUS
export const updateTicketStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = [
      "open",
      "in_progress",
      "resolved",
      "closed"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket status"
      });
    }

    const ticket = await Ticket.findById(id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found"
      });
    }

    // Agent can update only assigned tickets
    if (
      req.user.role === "agent" &&
      ticket.assignedTo?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only update tickets assigned to you"
      });
    }

    ticket.status = status;

    await ticket.save();

    return res.status(200).json({
      success: true,
      message: "Ticket status updated successfully",
      data: ticket
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update ticket status"
    });
  }
};

export const getTicketById = async (req, res) => {
  try {
    const { id } = req.params;

    const ticket = await Ticket.findById(id)
      .populate("createdBy", "name email")
      .populate("assignedTo", "name email");

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found"
      });
    }

    const isAdmin = req.user.role === "admin";

    const isOwner =
      ticket.createdBy._id.toString() === req.user._id.toString();

    const isAssignedAgent =
      ticket.assignedTo?._id.toString() === req.user._id.toString();

    if (!isAdmin && !isOwner && !isAssignedAgent) {
      return res.status(403).json({
        success: false,
        message: "You cannot access this ticket"
      });
    }

    return res.status(200).json({
      success: true,
      data: ticket
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch ticket"
    });
  }
};