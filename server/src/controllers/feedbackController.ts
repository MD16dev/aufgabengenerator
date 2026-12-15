import { Response, NextFunction } from 'express';
import { prisma } from '../utils/db';
import { AuthenticatedRequest } from '../middleware/auth';

const MAX_FEEDBACK_MESSAGE_LENGTH = 1000;
const MAX_FEEDBACK_EMAIL_LENGTH = 254;
const MAX_ISSUE_TITLE_LENGTH = 150;
const MAX_ISSUE_BODY_LENGTH = 2000;

function isAdmin(req: AuthenticatedRequest): boolean {
  return !!req.user && req.user.isAdmin === true;
}

function buildDefaultIssueTitle(category: string, message: string): string {
  const preview = message.substring(0, 50);
  const suffix = message.length > 50 ? '...' : '';
  return `[${category}] ${preview}${suffix}`;
}

function buildDefaultIssueBody(feedback: {
  category: string;
  message: string;
  createdAt: Date;
}): string {
  const label = feedback.category === 'BUG' ? '🐛 Bug-Report' : '💬 Feedback';
  return `### ${label}\n\n${feedback.message}\n\n---\n* **Erstellt am:** ${new Date(feedback.createdAt).toLocaleString('de-DE')}\n* **Gesendet über:** AufgabenGenerator App`;
}

/**
 * Handle feedback/bug report submission.
 */
export const createFeedback = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { category, message, email } = req.body;
    const userId = req.user?.userId || null;

    if (!category || !message) {
      return res.status(400).json({ error: { message: 'Bitte Kategorie und Nachricht eingeben.' } });
    }

    if (category !== 'BUG' && category !== 'FEEDBACK') {
      return res.status(400).json({ error: { message: 'Ungültige Kategorie. Erlaubt sind BUG oder FEEDBACK.' } });
    }

    if (typeof message !== 'string' || message.trim().length < 5) {
      return res.status(400).json({ error: { message: 'Die Nachricht muss mindestens 5 Zeichen lang sein.' } });
    }

    if (message.trim().length > MAX_FEEDBACK_MESSAGE_LENGTH) {
      return res.status(400).json({ error: { message: `Die Nachricht darf maximal ${MAX_FEEDBACK_MESSAGE_LENGTH} Zeichen lang sein.` } });
    }

    if (email && (typeof email !== 'string' || email.trim().length > MAX_FEEDBACK_EMAIL_LENGTH)) {
      return res.status(400).json({ error: { message: `Die E-Mail-Adresse darf maximal ${MAX_FEEDBACK_EMAIL_LENGTH} Zeichen lang sein.` } });
    }

    const feedback = await prisma.feedback.create({
      data: {
        category,
        message: message.trim(),
        email: email ? email.trim() : null,
        userId
      }
    });

    res.status(201).json({
      success: true,
      feedback: {
        id: feedback.id,
        category: feedback.category,
        message: feedback.message,
        email: feedback.email,
        createdAt: feedback.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all feedback submissions (Admin only).
 */
export const getFeedbacks = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!isAdmin(req)) {
      return res.status(403).json({ error: { message: 'Nicht autorisiert. Nur Administratoren haben Zugriff.' } });
    }

    const feedbacks = await prisma.feedback.findMany({
      orderBy: { createdAt: 'desc' }
    });

    res.json(feedbacks);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a feedback entry (Admin only).
 */
export const deleteFeedback = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!isAdmin(req)) {
      return res.status(403).json({ error: { message: 'Nicht autorisiert. Nur Administratoren haben Zugriff.' } });
    }

    const { id } = req.params;

    const feedback = await prisma.feedback.findUnique({ where: { id } });
    if (!feedback) {
      return res.status(404).json({ error: { message: 'Feedback-Eintrag nicht gefunden.' } });
    }

    await prisma.feedback.delete({ where: { id } });

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

/**
 * Create a GitHub Issue from a feedback entry (Admin only).
 */
export const createGitHubIssue = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!isAdmin(req)) {
      return res.status(403).json({ error: { message: 'Nicht autorisiert. Nur Administratoren haben Zugriff.' } });
    }

    const { id } = req.params;
    const { title, body } = req.body;

    const feedback = await prisma.feedback.findUnique({
      where: { id }
    });

    if (!feedback) {
      return res.status(404).json({ error: { message: 'Feedback-Eintrag nicht gefunden.' } });
    }

    if (feedback.githubIssueUrl) {
      return res.status(400).json({ error: { message: 'Für dieses Feedback existiert bereits ein GitHub Issue.' } });
    }

    const issueTitle = typeof title === 'string' && title.trim()
      ? title.trim()
      : buildDefaultIssueTitle(feedback.category, feedback.message);

    const issueBody = typeof body === 'string' && body.trim()
      ? body.trim()
      : buildDefaultIssueBody(feedback);

    if (issueTitle.length < 3) {
      return res.status(400).json({ error: { message: 'Der Issue-Titel muss mindestens 3 Zeichen lang sein.' } });
    }

    if (issueTitle.length > MAX_ISSUE_TITLE_LENGTH) {
      return res.status(400).json({ error: { message: `Der Issue-Titel darf maximal ${MAX_ISSUE_TITLE_LENGTH} Zeichen lang sein.` } });
    }

    if (issueBody.length < 5) {
      return res.status(400).json({ error: { message: 'Die Issue-Beschreibung muss mindestens 5 Zeichen lang sein.' } });
    }

    if (issueBody.length > MAX_ISSUE_BODY_LENGTH) {
      return res.status(400).json({ error: { message: `Die Issue-Beschreibung darf maximal ${MAX_ISSUE_BODY_LENGTH} Zeichen lang sein.` } });
    }

    const githubToken = process.env.GITHUB_TOKEN;
    const githubRepo = process.env.GITHUB_REPO || 'MD16dev/aufgabengenerator';

    if (!githubToken) {
      return res.status(500).json({
        error: { message: 'GitHub-Token (GITHUB_TOKEN) ist auf dem Server nicht konfiguriert. Bitte erstelle ein PAT und trage es in die .env ein.' }
      });
    }

    const response = await fetch(`https://api.github.com/repos/${githubRepo}/issues`, {
      method: 'POST',
      headers: {
        'Authorization': `token ${githubToken}`,
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'AufgabenGenerator-App',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: issueTitle,
        body: issueBody
      })
    });

    const data: any = await response.json();

    if (!response.ok) {
      console.error('GitHub API Error response:', data);
      return res.status(502).json({
        error: { message: `GitHub API-Fehler: ${data.message || response.statusText}` }
      });
    }

    const issueUrl = data.html_url;

    const updatedFeedback = await prisma.feedback.update({
      where: { id },
      data: { githubIssueUrl: issueUrl }
    });

    res.json({
      success: true,
      githubIssueUrl: issueUrl,
      feedback: updatedFeedback
    });

  } catch (error) {
    next(error);
  }
};
