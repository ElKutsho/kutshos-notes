import { Request, Response, NextFunction } from 'express';
import { Page } from '../models/Page.js';
import mongoose from 'mongoose';

// GET /api/pages - Get all pages for sidebar (without content)
export const getPages = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const pages = await Page.find({
      userId: req.user!.id,
      isArchived: false,
    })
      .select('-content')
      .sort({ order: 1, createdAt: 1 })
      .lean();

    res.json(pages);
  } catch (error) {
    next(error);
  }
};

// GET /api/pages/trash - Get archived pages
export const getTrash = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const pages = await Page.find({
      userId: req.user!.id,
      isArchived: true,
    })
      .select('-content')
      .sort({ updatedAt: -1 })
      .lean();

    res.json(pages);
  } catch (error) {
    next(error);
  }
};

// GET /api/pages/:id - Get single page with content
export const getPage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const page = await Page.findOne({
      _id: req.params.id,
      userId: req.user!.id,
    }).lean();

    if (!page) {
      res.status(404).json({ message: 'Page not found' });
      return;
    }

    res.json(page);
  } catch (error) {
    next(error);
  }
};

// POST /api/pages - Create a new page
export const createPage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { title, parentId, icon } = req.body;

    // Calculate order: max order among siblings + 1
    const maxOrderPage = await Page.findOne({
      userId: req.user!.id,
      parentId: parentId || null,
      isArchived: false,
    })
      .sort({ order: -1 })
      .select('order')
      .lean();

    const order = maxOrderPage ? maxOrderPage.order + 1 : 0;

    const page = await Page.create({
      title: title || 'Untitled',
      icon: icon || '',
      userId: req.user!.id,
      parentId: parentId || null,
      order,
      content: [],
    });

    res.status(201).json(page);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/pages/:id - Update a page
export const updatePage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Whitelist allowed fields
    const allowedFields = ['title', 'content', 'icon', 'coverImage', 'isFavorite', 'parentId', 'order'];
    const updates: Record<string, any> = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const page = await Page.findOneAndUpdate(
      { _id: req.params.id, userId: req.user!.id },
      { $set: updates },
      { new: true }
    );

    if (!page) {
      res.status(404).json({ message: 'Page not found' });
      return;
    }

    res.json(page);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/pages/:id - Soft delete (archive) page and all descendants
export const archivePage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const pageId = req.params.id;
    const userId = req.user!.id;

    // Verify page belongs to user
    const page = await Page.findOne({ _id: pageId, userId });
    if (!page) {
      res.status(404).json({ message: 'Page not found' });
      return;
    }

    // Collect all descendant IDs using BFS
    const idsToArchive: string[] = [pageId];
    const queue: string[] = [pageId];

    while (queue.length > 0) {
      const currentId = queue.shift()!;
      const children = await Page.find({
        parentId: currentId,
        userId,
        isArchived: false,
      })
        .select('_id')
        .lean();

      for (const child of children) {
        idsToArchive.push(child._id.toString());
        queue.push(child._id.toString());
      }
    }

    // Archive all pages
    await Page.updateMany(
      { _id: { $in: idsToArchive }, userId },
      { $set: { isArchived: true } }
    );

    res.json({ message: 'Page archived', archivedCount: idsToArchive.length });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/pages/:id/restore - Restore page from trash
export const restorePage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const pageId = req.params.id;
    const userId = req.user!.id;

    const page = await Page.findOne({ _id: pageId, userId });
    if (!page) {
      res.status(404).json({ message: 'Page not found' });
      return;
    }

    // Restore this page
    page.isArchived = false;
    await page.save();

    // Also restore all ancestors to make sure the page is reachable
    let currentParentId = page.parentId;
    while (currentParentId) {
      const parent = await Page.findOneAndUpdate(
        { _id: currentParentId, userId, isArchived: true },
        { $set: { isArchived: false } },
        { new: true }
      );
      currentParentId = parent?.parentId || null;
    }

    // Restore all descendants too
    const queue: string[] = [pageId];
    while (queue.length > 0) {
      const currentId = queue.shift()!;
      const children = await Page.find({
        parentId: currentId,
        userId,
        isArchived: true,
      })
        .select('_id')
        .lean();

      for (const child of children) {
        queue.push(child._id.toString());
      }

      if (children.length > 0) {
        await Page.updateMany(
          { _id: { $in: children.map((c) => c._id) }, userId },
          { $set: { isArchived: false } }
        );
      }
    }

    res.json({ message: 'Page restored' });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/pages/:id/permanent - Permanently delete page and descendants
export const permanentDelete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const pageId = req.params.id;
    const userId = req.user!.id;

    // Collect all descendant IDs
    const idsToDelete: string[] = [pageId];
    const queue: string[] = [pageId];

    while (queue.length > 0) {
      const currentId = queue.shift()!;
      const children = await Page.find({ parentId: currentId, userId })
        .select('_id')
        .lean();

      for (const child of children) {
        idsToDelete.push(child._id.toString());
        queue.push(child._id.toString());
      }
    }

    await Page.deleteMany({ _id: { $in: idsToDelete }, userId });

    res.json({ message: 'Page permanently deleted', deletedCount: idsToDelete.length });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/pages/:id/reorder - Reorder page (change parent and/or position)
export const reorderPage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { parentId, order } = req.body;
    const pageId = req.params.id;
    const userId = req.user!.id;

    const page = await Page.findOne({ _id: pageId, userId });
    if (!page) {
      res.status(404).json({ message: 'Page not found' });
      return;
    }

    const oldParentId = page.parentId;
    const newParentId = parentId === undefined ? oldParentId : (parentId || null);
    const newOrder = order ?? page.order;

    // Shift sibling orders at new position
    await Page.updateMany(
      {
        userId,
        parentId: newParentId,
        order: { $gte: newOrder },
        _id: { $ne: pageId },
        isArchived: false,
      },
      { $inc: { order: 1 } }
    );

    // Update the page
    page.parentId = newParentId;
    page.order = newOrder;
    await page.save();

    res.json(page);
  } catch (error) {
    next(error);
  }
};
