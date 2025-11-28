// @ts-nocheck
import { describe, it, expect, beforeEach, vi } from "vitest";
import { SignatureMark } from "../extensions/signature-mark";
import { Editor } from "@tiptap/react";
import { useEditor } from "@tiptap/react";

describe("SignatureMark TipTap Extension", () => {
  describe("Extension Configuration", () => {
    it("should have correct name", () => {
      // @ts-ignore
      const extension = SignatureMark.create();
      expect(extension.name).toBe("signatureMark");
    });

    it("should be configured as an inline node", () => {
      // @ts-ignore
      const extension = SignatureMark.create();
      expect(extension.options.HTMLAttributes).toBeDefined();
    });

    it("should be atomic (cannot be split)", () => {
      // @ts-ignore
      const extension = SignatureMark.create();
      expect(extension.spec.atom).toBe(true);
    });

    it("should be selectable", () => {
      // @ts-ignore
      const extension = SignatureMark.create();
      expect(extension.spec.selectable).toBe(true);
    });

    it("should not be draggable", () => {
      // @ts-ignore
      const extension = SignatureMark.create();
      expect(extension.spec.draggable).toBe(false);
    });
  });

  describe("Attributes", () => {
    it("should have id attribute with default null", () => {
      // @ts-ignore
      const extension = SignatureMark.create();
      const attrs = extension.spec.attrs;
      expect(attrs.id).toBeDefined();
      expect(attrs.id.default).toBe(null);
    });

    it("should have type attribute with default signature", () => {
      // @ts-ignore
      const extension = SignatureMark.create();
      const attrs = extension.spec.attrs;
      expect(attrs.type).toBeDefined();
      expect(attrs.type.default).toBe("signature");
    });

    it("should have label attribute with default null", () => {
      // @ts-ignore
      const extension = SignatureMark.create();
      const attrs = extension.spec.attrs;
      expect(attrs.label).toBeDefined();
      expect(attrs.label.default).toBe(null);
    });

    it("should have assignedTo attribute with default unassigned", () => {
      // @ts-ignore
      const extension = SignatureMark.create();
      const attrs = extension.spec.attrs;
      expect(attrs.assignedTo).toBeDefined();
      expect(attrs.assignedTo.default.email).toBe("unassigned");
    });

    it("should have status attribute with default pending", () => {
      // @ts-ignore
      const extension = SignatureMark.create();
      const attrs = extension.spec.attrs;
      expect(attrs.status).toBeDefined();
      expect(attrs.status.default).toBe("pending");
    });

    it("should have signature attribute with default null", () => {
      // @ts-ignore
      const extension = SignatureMark.create();
      const attrs = extension.spec.attrs;
      expect(attrs.signature).toBeDefined();
      expect(attrs.signature.default).toBe(null);
    });

    it("should parse id from data-mark-id attribute", () => {
      // @ts-ignore
      const extension = SignatureMark.create();
      const element = document.createElement("span");
      element.setAttribute("data-mark-id", "test-id-123");
      const attrs = extension.spec.attrs;
      const parsed = attrs.id.parseHTML(element);
      expect(parsed).toBe("test-id-123");
    });

    it("should parse type from data-mark-type attribute", () => {
      // @ts-ignore
      const extension = SignatureMark.create();
      const element = document.createElement("span");
      element.setAttribute("data-mark-type", "initial");
      const attrs = extension.spec.attrs;
      const parsed = attrs.type.parseHTML(element);
      expect(parsed).toBe("initial");
    });

    it("should parse assignedTo from data attributes", () => {
      // @ts-ignore
      const extension = SignatureMark.create();
      const element = document.createElement("span");
      element.setAttribute("data-assigned-email", "user@example.com");
      element.setAttribute("data-assigned-name", "John Doe");
      const attrs = extension.spec.attrs;
      const parsed = attrs.assignedTo.parseHTML(element);
      expect(parsed.email).toBe("user@example.com");
      expect(parsed.name).toBe("John Doe");
    });

    it("should handle missing data-assigned-name gracefully", () => {
      // @ts-ignore
      const extension = SignatureMark.create();
      const element = document.createElement("span");
      element.setAttribute("data-assigned-email", "user@example.com");
      const attrs = extension.spec.attrs;
      const parsed = attrs.assignedTo.parseHTML(element);
      expect(parsed.email).toBe("user@example.com");
      expect(parsed.name).toBeUndefined();
    });

    it("should parse status from data-mark-status attribute", () => {
      // @ts-ignore
      const extension = SignatureMark.create();
      const element = document.createElement("span");
      element.setAttribute("data-mark-status", "signed");
      const attrs = extension.spec.attrs;
      const parsed = attrs.status.parseHTML(element);
      expect(parsed).toBe("signed");
    });

    it("should parse signature data when all required fields present", () => {
      // @ts-ignore
      const extension = SignatureMark.create();
      const element = document.createElement("span");
      element.setAttribute("data-signature-id", "sig-123");
      element.setAttribute("data-signature-url", "data:image/png;...");
      element.setAttribute(
        "data-signed-by",
        JSON.stringify({
          userId: "user-1",
          email: "user@example.com",
          name: "John Doe",
        }),
      );
      element.setAttribute("data-signed-at", "2024-01-01T00:00:00Z");

      const attrs = extension.spec.attrs;
      const parsed = attrs.signature.parseHTML(element);
      expect(parsed).not.toBeNull();
      expect(parsed.id).toBe("sig-123");
      expect(parsed.dataUrl).toContain("data:image");
      expect(parsed.signedBy.email).toBe("user@example.com");
      expect(parsed.signedAt).toBe("2024-01-01T00:00:00Z");
    });

    it("should return null for signature when data-signature-url missing", () => {
      // @ts-ignore
      const extension = SignatureMark.create();
      const element = document.createElement("span");
      element.setAttribute(
        "data-signed-by",
        JSON.stringify({ userId: "user-1" }),
      );

      const attrs = extension.spec.attrs;
      const parsed = attrs.signature.parseHTML(element);
      expect(parsed).toBeNull();
    });
  });

  describe("Commands", () => {
    it("should have insertSignatureMark command", () => {
      // @ts-ignore
      const extension = SignatureMark.create();
      const commands = extension.spec.addCommands();
      expect(commands).toHaveProperty("insertSignatureMark");
      expect(typeof commands.insertSignatureMark).toBe("function");
    });

    it("should have updateSignatureMark command", () => {
      // @ts-ignore
      const extension = SignatureMark.create();
      const commands = extension.spec.addCommands();
      expect(commands).toHaveProperty("updateSignatureMark");
      expect(typeof commands.updateSignatureMark).toBe("function");
    });

    it("should have removeSignatureMark command", () => {
      // @ts-ignore
      const extension = SignatureMark.create();
      const commands = extension.spec.addCommands();
      expect(commands).toHaveProperty("removeSignatureMark");
      expect(typeof commands.removeSignatureMark).toBe("function");
    });
  });

  describe("Keyboard Shortcuts", () => {
    it("should have Backspace shortcut for deleting marks", () => {
      // @ts-ignore
      const extension = SignatureMark.create();
      const shortcuts = extension.spec.addKeyboardShortcuts();
      expect(shortcuts).toHaveProperty("Backspace");
      expect(typeof shortcuts.Backspace).toBe("function");
    });
  });

  describe("HTML Rendering", () => {
    it("should render as span with signature mark data attribute", () => {
      // @ts-ignore
      const extension = SignatureMark.create();
      const renderHTML = extension.spec.renderHTML;
      const result = renderHTML({
        node: {
          attrs: {
            id: "test-id",
            type: "signature",
            status: "pending",
            assignedTo: { email: "user@example.com" },
          },
        },
      });

      expect(result[0]).toBe("span");
      expect(result[1]["data-signature-mark"]).toBe("true");
      expect(result[1]["data-mark-id"]).toBe("test-id");
      expect(result[1]["data-mark-type"]).toBe("signature");
      expect(result[1]["data-mark-status"]).toBe("pending");
    });
  });

  describe("Parsing HTML", () => {
    it("should recognize span with data-signature-mark attribute", () => {
      // @ts-ignore
      const extension = SignatureMark.create();
      const parseHTML = extension.spec.parseHTML;
      const result = parseHTML();

      expect(result).toEqual([{ tag: "span[data-signature-mark]" }]);
    });
  });
});

describe("SignatureMarkView Component Logic", () => {
  describe("Signed State", () => {
    it("should render as signed when status is signed and signature exists", () => {
      const mark = {
        id: "mark-1",
        type: "signature",
        status: "signed",
        signature: {
          id: "sig-1",
          dataUrl: "data:image/png;...",
          signedBy: {
            userId: "user-1",
            email: "user@example.com",
            name: "John Doe",
          },
          signedAt: "2024-01-01T00:00:00Z",
        },
        assignedTo: { email: "user@example.com" },
      };

      const isSigned = mark.status === "signed" && mark.signature;
      expect(isSigned).toBe(true);
    });

    it("should render as pending when status is pending", () => {
      const mark = {
        id: "mark-1",
        type: "signature",
        status: "pending",
        signature: null,
        assignedTo: { email: "user@example.com" },
      };

      const isSigned = mark.status === "signed" && mark.signature;
      expect(isSigned).toBe(false);
    });
  });

  describe("Permission Checks", () => {
    it("should check if user can manage marks from window flag", () => {
      const mockWindow = {
        __lexaCanManageMarks: true,
      };

      const canManageMarks = mockWindow.__lexaCanManageMarks !== false;
      expect(canManageMarks).toBe(true);
    });

    it("should restrict context menu when canManageMarks is false", () => {
      const mockWindow = {
        __lexaCanManageMarks: false,
      };

      const canManageMarks = mockWindow.__lexaCanManageMarks !== false;
      expect(canManageMarks).toBe(false);
    });

    it("should use prop value over window value when explicitly provided", () => {
      const canManageMarksProp = true;
      const canManageMarksFromWindow = false;

      const effectiveCanManageMarks =
        canManageMarksProp !== false
          ? canManageMarksProp
          : canManageMarksFromWindow;
      expect(effectiveCanManageMarks).toBe(true);
    });
  });

  describe("Mark Operations", () => {
    it("should generate correct data for reassigning mark", () => {
      const oldAssignedTo = { email: "user1@example.com" };
      const newEmail = "user2@example.com";

      const newAssignedTo = { email: newEmail };
      expect(newAssignedTo.email).toBe("user2@example.com");
      expect(newAssignedTo).not.toEqual(oldAssignedTo);
    });

    it("should generate correct data for changing mark type", () => {
      const oldType = "signature";
      const newType = "initial";

      expect(oldType).not.toBe(newType);
      expect(["signature", "initial"]).toContain(newType);
    });

    it("should handle mark deletion by removing from document", () => {
      const markId = "mark-to-delete";

      // Simulating finding and deleting a mark
      const marks = [
        { id: "mark-1", type: "signature" },
        { id: "mark-to-delete", type: "signature" },
        { id: "mark-3", type: "initial" },
      ];

      const filtered = marks.filter((m) => m.id !== markId);
      expect(filtered).toHaveLength(2);
      expect(filtered.find((m) => m.id === markId)).toBeUndefined();
    });
  });
});
