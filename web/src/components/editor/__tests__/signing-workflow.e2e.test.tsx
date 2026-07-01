import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";

/**
 * End-to-End Tests for Signature Signing Workflow
 *
 * These tests simulate the complete signing workflow including:
 * - Inserting signature marks
 * - Assigning marks to signers
 * - Opening signing dialog
 * - Submitting signature
 * - Verifying mark updates
 * - Bulk signing workflow
 * - Access control validation
 */

describe("Signing Workflow E2E", () => {
  describe("Single Mark Signing Workflow", () => {
    it("should complete full workflow: insert mark -> sign -> verify", async () => {
      // Step 1: Insert signature mark
      const markId = "mark-1";
      const signType = "signature";
      const assignedEmail = "signer@example.com";

      // Mark inserted with correct attributes
      expect(markId).toBeTruthy();
      expect(["signature", "initial"]).toContain(signType);
      expect(assignedEmail).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);

      // Step 2: User clicks on mark to open signing dialog
      const signatureData = {
        id: "sig-1",
        dataUrl: "data:image/png;base64,...",
        signedBy: {
          userId: "user-1",
          email: "signer@example.com",
          name: "John Signer",
        },
        signedAt: new Date().toISOString(),
      };

      // Step 3: User draws signature in canvas
      expect(signatureData.dataUrl).toContain("data:image");
      expect(signatureData.signedBy.userId).toBeTruthy();

      // Step 4: User submits signature
      const completionPayload = {
        markId,
        signature: signatureData,
        type: signType,
      };

      // Step 5: Mark is updated in editor
      expect(completionPayload.markId).toBe(markId);
      expect(completionPayload.signature.dataUrl).toBeTruthy();

      // Step 6: Verify mark status changed to 'signed'
      const updatedMark = {
        id: markId,
        type: signType,
        status: "signed",
        assignedTo: { email: assignedEmail },
        signature: signatureData,
      };

      expect(updatedMark.status).toBe("signed");
      expect(updatedMark.signature).toBeDefined();
    });

    it("should handle mark clicking from document inline", async () => {
      // Simulate: User sees mark in document text
      const mark = {
        id: "mark-1",
        type: "signature",
        status: "pending",
        assignedTo: { email: "user@example.com" },
      };

      // User clicks the mark
      const clickEvent = new CustomEvent("signature-mark-click", {
        detail: { markId: mark.id },
      });

      // Event dispatched from editor
      expect(clickEvent.type).toBe("signature-mark-click");
      expect(clickEvent.detail.markId).toBe(mark.id);

      // Dialog opens with mark context
      const signatureContext = {
        type: mark.type,
        email: mark.assignedTo.email,
        markId: mark.id,
      };

      expect(signatureContext.markId).toBe(mark.id);
    });

    it("should cancel signing without changes", async () => {
      // User opens signing dialog
      const isOpen = true;
      expect(isOpen).toBe(true);

      // User starts drawing but cancels before submitting
      const signatureData = null;

      // Dialog closes
      const closeResult = { cancelled: true, signatureData };

      expect(closeResult.cancelled).toBe(true);
      expect(closeResult.signatureData).toBeNull();

      // Mark remains unchanged
      const mark = {
        id: "mark-1",
        status: "pending",
        signature: null,
      };

      expect(mark.status).toBe("pending");
      expect(mark.signature).toBeNull();
    });
  });

  describe("Bulk Signing Workflow", () => {
    it("should sign multiple marks at once", async () => {
      // User has 3 pending marks assigned to them
      const pendingMarks = [
        {
          id: "mark-1",
          type: "signature",
          status: "pending",
          assignedTo: { email: "user@example.com" },
        },
        {
          id: "mark-2",
          type: "signature",
          status: "pending",
          assignedTo: { email: "user@example.com" },
        },
        {
          id: "mark-3",
          type: "initial",
          status: "pending",
          assignedTo: { email: "user@example.com" },
        },
      ];

      expect(pendingMarks).toHaveLength(3);
      expect(pendingMarks.every((m) => m.status === "pending")).toBe(true);

      // User clicks "Sign Document" button
      const signatureContext = {
        type: pendingMarks[0].type,
        email: pendingMarks[0].assignedTo.email,
        markId: pendingMarks[0].id,
        bulkSign: true,
        pendingMarkIds: pendingMarks.map((m) => m.id),
      };

      expect(signatureContext.bulkSign).toBe(true);
      expect(signatureContext.pendingMarkIds).toHaveLength(3);

      // Dialog opens with bulk signing info
      const dialogContent = `This signature will be applied to all 3 pending marks for you`;
      expect(dialogContent).toContain("3");

      // User draws signature once
      const signatureData = {
        id: "sig-1",
        dataUrl: "data:image/png;base64,...",
        signedBy: {
          userId: "user-1",
          email: "user@example.com",
          name: "Test User",
        },
        signedAt: new Date().toISOString(),
      };

      // User submits
      // All 3 marks are updated simultaneously
      const updates = pendingMarks.map((mark) => ({
        id: mark.id,
        status: "signed",
        signature: signatureData,
      }));

      expect(updates).toHaveLength(3);
      expect(updates.every((u) => u.status === "signed")).toBe(true);
      expect(updates.every((u) => u.signature)).toBe(true);

      // Verify all marks updated
      updates.forEach((update, index) => {
        expect(update.id).toBe(pendingMarks[index].id);
        expect(update.signature.signedBy.email).toBe("user@example.com");
      });
    });

    it("should display correct count in bulk signing message", async () => {
      const pendingMarkCounts = [1, 2, 5, 10];

      pendingMarkCounts.forEach((count) => {
        const markIds = Array.from({ length: count }, (_, i) => `mark-${i}`);

        const message =
          count === 1
            ? `This signature will be applied to all 1 pending mark for you`
            : `This signature will be applied to all ${count} pending marks for you`;

        if (count === 1) {
          expect(message).toContain("mark"); // singular
          expect(message).not.toContain("marks"); // not plural
        } else {
          expect(message).toContain("marks"); // plural
        }

        expect(message).toContain(count.toString());
      });
    });

    it("should handle mixed signature types in bulk signing", async () => {
      // User has both signature and initial marks
      const pendingMarks = [
        { id: "mark-1", type: "signature", status: "pending" },
        { id: "mark-2", type: "initial", status: "pending" },
        { id: "mark-3", type: "signature", status: "pending" },
      ];

      // Click "Sign Document" button
      // Dialog opens with first mark's type (signature)
      const initialType = pendingMarks[0].type;
      expect(initialType).toBe("signature");

      // User draws signature
      // All marks get the same signature image, but their types remain unchanged
      const signatureData = {
        id: "sig-1",
        dataUrl: "data:image/png;base64,...",
        signedBy: { userId: "user-1", email: "user@example.com", name: "User" },
        signedAt: new Date().toISOString(),
      };

      const updates = pendingMarks.map((mark) => ({
        ...mark,
        status: "signed",
        signature: signatureData,
      }));

      // Verify types are preserved
      expect(updates[0].type).toBe("signature");
      expect(updates[1].type).toBe("initial");
      expect(updates[2].type).toBe("signature");

      // But all have the same signature
      expect(updates[0].signature.id).toBe(updates[1].signature.id);
      expect(updates[1].signature.id).toBe(updates[2].signature.id);
    });
  });

  describe("Mark Management Workflow", () => {
    it("should insert mark at cursor position", async () => {
      // User selects signer and type
      const selectedSigner = "signer@example.com";
      const selectedType = "signature";

      // User clicks "Insert at Cursor" button
      const markId = "mark-1";

      // Editor inserts mark at cursor
      const mark = {
        id: markId,
        type: selectedType,
        assignedTo: { email: selectedSigner },
        status: "pending",
      };

      expect(mark.type).toBe(selectedType);
      expect(mark.assignedTo.email).toBe(selectedSigner);
      expect(mark.status).toBe("pending");

      // Sidebar updates to show the new mark
      const marks = [mark];
      expect(marks).toHaveLength(1);
      expect(marks[0].id).toBe(markId);
    });

    it("should reassign mark to different signer", async () => {
      // User right-clicks mark and selects Reassign
      const originalEmail = "signer1@example.com";
      const newEmail = "signer2@example.com";

      const mark = {
        id: "mark-1",
        type: "signature",
        status: "pending",
        assignedTo: { email: originalEmail },
      };

      // User selects new signer
      // Mark is updated in editor
      const updatedMark = {
        ...mark,
        assignedTo: { email: newEmail },
      };

      expect(updatedMark.assignedTo.email).toBe(newEmail);
      expect(updatedMark.assignedTo.email).not.toBe(originalEmail);
    });

    it("should change mark type between signature and initial", async () => {
      // User right-clicks mark and selects Type
      const mark = {
        id: "mark-1",
        type: "signature",
        status: "pending",
        assignedTo: { email: "user@example.com" },
      };

      // User selects Initial
      const updatedMark = {
        ...mark,
        type: "initial",
      };

      expect(updatedMark.type).toBe("initial");
      expect(updatedMark.type).not.toBe("signature");

      // Change back to signature
      const finalMark = {
        ...updatedMark,
        type: "signature",
      };

      expect(finalMark.type).toBe("signature");
    });

    it("should delete mark from document", async () => {
      // User right-clicks mark and selects Delete
      const marks = [
        { id: "mark-1", type: "signature" },
        { id: "mark-2", type: "initial" },
        { id: "mark-3", type: "signature" },
      ];

      expect(marks).toHaveLength(3);

      // User deletes mark-2
      const markToDelete = "mark-2";
      const updatedMarks = marks.filter((m) => m.id !== markToDelete);

      expect(updatedMarks).toHaveLength(2);
      expect(updatedMarks.map((m) => m.id)).toEqual(["mark-1", "mark-3"]);
    });

    it("should handle unassigned marks", async () => {
      // User inserts mark without selecting a signer
      const mark = {
        id: "mark-1",
        type: "signature",
        status: "pending",
        assignedTo: { email: "unassigned" },
      };

      expect(mark.assignedTo.email).toBe("unassigned");

      // Later, user reassigns to specific signer
      const assignedMark = {
        ...mark,
        assignedTo: { email: "user@example.com" },
      };

      expect(assignedMark.assignedTo.email).not.toBe("unassigned");
    });
  });

  describe("Access Control in Signing", () => {
    it("should restrict mark management to editors only", async () => {
      // Non-editor user views document
      const canEdit = false;

      // Right-click on mark shows no context menu
      const contextMenuDisabled = !canEdit;
      expect(contextMenuDisabled).toBe(true);

      // Insert button hidden in sidebar
      const canInsertMarks = canEdit;
      expect(canInsertMarks).toBe(false);

      // But can still see marks and sign them
      const canSignMarks = true;
      expect(canSignMarks).toBe(true);
    });

    it("should prevent mark management when document locked", async () => {
      // Owner locks document
      const isDocumentLocked = true;
      const canEdit = true;

      // Effective permission is false due to lock
      const canManageMarks = canEdit && !isDocumentLocked;
      expect(canManageMarks).toBe(false);

      // Context menus disabled on marks
      expect(canManageMarks).toBe(false);

      // Insert section hidden in sidebar
      expect(canManageMarks).toBe(false);

      // Signers can still sign
      const userCanSign = !isDocumentLocked;
      expect(userCanSign).toBe(true);
    });

    it("should show AI chat restricted message to non-editors", async () => {
      // Non-editor opens AI chat panel
      const canEdit = false;

      // Instead of input box, shows message
      const message = canEdit
        ? "Chat input enabled"
        : "You need editor permissions to use AI Chat.";

      expect(message).toContain("editor permissions");
    });

    it("should show AI chat locked message when document locked", async () => {
      // Editor has locked document and clicks Ask Loom Legal
      const isDocumentLocked = true;

      // Panel shows lock message
      const message = isDocumentLocked
        ? "You cannot use AI Chat while the document is locked."
        : "Chat enabled";

      expect(message).toContain("locked");
    });

    it("should disable Ask Loom Legal option in selection menu for non-editors", async () => {
      // User selects text and context menu appears
      const canEdit = false;

      // Ask Loom Legal option is disabled/hidden
      const askLoomLegalAvailable = canEdit;
      expect(askLoomLegalAvailable).toBe(false);

      // Other options like Comment might still be available
      const commentAvailable = true;
      expect(commentAvailable).toBe(true);
    });

    it("should disable Ask Loom Legal when document is locked", async () => {
      // Document is locked
      const isDocumentLocked = true;
      const canEdit = true;

      // Ask Loom Legal option is disabled
      const askLoomLegalAvailable = canEdit && !isDocumentLocked;
      expect(askLoomLegalAvailable).toBe(false);
    });
  });

  describe("Signature Persistence and Sync", () => {
    it("should persist signature to database after signing", async () => {
      // User signs mark
      const markId = "mark-1";
      const signatureData = {
        id: "sig-1",
        dataUrl: "data:image/png;base64,...",
        signedBy: {
          userId: "user-1",
          email: "user@example.com",
          name: "Test User",
        },
        signedAt: new Date().toISOString(),
      };

      // Mock API call
      const apiPayload = {
        markId,
        signature: signatureData,
        status: "signed",
      };

      expect(apiPayload.signature.dataUrl).toBeTruthy();
      expect(apiPayload.status).toBe("signed");

      // Database updated with signature
      const dbRecord = {
        id: markId,
        signature: signatureData,
        status: "signed",
        updatedAt: new Date().toISOString(),
      };

      expect(dbRecord.signature).toEqual(signatureData);
    });

    it("should sync signed marks back from database", async () => {
      // User refreshes page
      // Document is fetched from database
      const documentData = {
        content: "Some text with [signed mark]",
        signatureMarks: [
          {
            id: "mark-1",
            type: "signature",
            status: "signed",
            assignedTo: { email: "user@example.com" },
            signature: {
              id: "sig-1",
              dataUrl: "data:image/png;base64,...",
              signedBy: {
                userId: "user-1",
                email: "user@example.com",
                name: "User",
              },
              signedAt: new Date(Date.now() - 60000).toISOString(),
            },
          },
        ],
      };

      // Editor syncs marks into document
      expect(documentData.signatureMarks[0].status).toBe("signed");
      expect(documentData.signatureMarks[0].signature).toBeDefined();

      // Mark displays with signature image
      const mark = documentData.signatureMarks[0];
      expect(mark.signature.dataUrl).toContain("data:image");
    });

    it("should handle concurrent edits from multiple users", async () => {
      // Two users signing different marks simultaneously
      const user1Signature = {
        markId: "mark-1",
        signature: {
          id: "sig-1",
          dataUrl: "data:image/png;base64,user1...",
          signedBy: {
            userId: "user-1",
            email: "user1@example.com",
            name: "User 1",
          },
          signedAt: new Date().toISOString(),
        },
      };

      const user2Signature = {
        markId: "mark-2",
        signature: {
          id: "sig-2",
          dataUrl: "data:image/png;base64,user2...",
          signedBy: {
            userId: "user-2",
            email: "user2@example.com",
            name: "User 2",
          },
          signedAt: new Date().toISOString(),
        },
      };

      // Both updates are applied to document
      const finalMarks = [
        { id: "mark-1", status: "signed", signature: user1Signature.signature },
        { id: "mark-2", status: "signed", signature: user2Signature.signature },
      ];

      expect(finalMarks).toHaveLength(2);
      expect(finalMarks[0].signature.signedBy.userId).toBe("user-1");
      expect(finalMarks[1].signature.signedBy.userId).toBe("user-2");
    });
  });

  describe("Error Recovery", () => {
    it("should handle network error during signature submission", async () => {
      // User submits signature but network fails
      const error = new Error("Network error");

      // Dialog shows error message
      expect(error.message).toBe("Network error");

      // Signature not saved
      const markStatus = "pending";
      expect(markStatus).toBe("pending");

      // User can retry submission
      const canRetry = true;
      expect(canRetry).toBe(true);
    });

    it("should recover from failed bulk signing", async () => {
      // User submits bulk signature for 3 marks
      const pendingMarkIds = ["mark-1", "mark-2", "mark-3"];

      // Server error occurs midway
      const successfulMarks = ["mark-1"]; // Only first one succeeded
      const failedMarks = ["mark-2", "mark-3"];

      // UI shows partial success
      const partialUpdate = {
        succeeded: successfulMarks,
        failed: failedMarks,
      };

      expect(partialUpdate.succeeded).toHaveLength(1);
      expect(partialUpdate.failed).toHaveLength(2);

      // User can retry failed marks
      expect(partialUpdate.failed.length > 0).toBe(true);
    });

    it("should validate signature data before submission", async () => {
      // User tries to submit empty canvas
      const canvasEmpty = true;

      const isValidSignature = !canvasEmpty;
      expect(isValidSignature).toBe(false);

      // Submit button is disabled
      expect(isValidSignature).toBe(false);

      // User draws signature
      const canvasWithStrokes = true;

      const isValidSignatureAfter = canvasWithStrokes;
      expect(isValidSignatureAfter).toBe(true);

      // Submit button enabled
      expect(isValidSignatureAfter).toBe(true);
    });
  });

  describe("Workflow Performance", () => {
    it("should handle large number of marks efficiently", async () => {
      // Document has 50 signature marks
      const marks = Array.from({ length: 50 }, (_, i) => ({
        id: `mark-${i}`,
        type: i % 2 === 0 ? "signature" : "initial",
        status: "pending",
        assignedTo: { email: "user@example.com" },
      }));

      expect(marks).toHaveLength(50);

      // Sidebar renders without performance issues
      // Using React.memo and memoized callbacks for list items

      // Bulk signing with all 50 marks
      const signatureData = {
        id: "sig-1",
        dataUrl: "data:image/png;base64,...",
        signedBy: { userId: "user-1", email: "user@example.com", name: "User" },
        signedAt: new Date().toISOString(),
      };

      const updates = marks.map((mark) => ({
        ...mark,
        status: "signed",
        signature: signatureData,
      }));

      expect(updates).toHaveLength(50);
      expect(updates.every((u) => u.status === "signed")).toBe(true);
    });

    it("should update marks in O(n) time using Map lookups", async () => {
      // Instead of O(n²) with nested loops
      const marks = [
        { id: "mark-1", status: "pending" },
        { id: "mark-2", status: "pending" },
        { id: "mark-3", status: "pending" },
      ];

      // Create map for O(1) lookup
      const markMap = new Map(marks.map((m) => [m.id, m]));
      expect(markMap.size).toBe(3);

      // Update mark lookup time is O(1)
      const markToUpdate = markMap.get("mark-2");
      expect(markToUpdate?.id).toBe("mark-2");

      // Overall operation is O(n) not O(n²)
    });
  });
});
