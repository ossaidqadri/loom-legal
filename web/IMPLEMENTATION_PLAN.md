# Implementation Plan: Unsaved Changes Indicator

## Overview
Plan for implementing an efficient "Unsaved Changes" indicator that accurately reflects when the document has been modified and not yet saved.

## Current State
- Editor uses TipTap with `onUpdate` and `onSelectionUpdate` event handlers
- `onUpdate` already handles content changes and comment range updates
- `onSelectionUpdate` handles text selection changes
- Both events are already debounced for performance
- EditableTitle component has its own independent save mechanism using `updateDocument`
- Signature operations also use `updateDocument` for saving
- Sharing/permissions use `updateDocument` for saving
- All use the same underlying CloudStore update mechanism

## Target Architecture
- Add `hasUnsavedChanges` boolean flag to `editorUIState`
- Extend existing `onUpdate` handler to track changes
- Display indicator in header when changes exist and not saving

## Implementation Strategy

### 1. State Management
```typescript
// In state/editor.ts
export const editorUIState = atom({
  // ... existing properties
  hasUnsavedChanges: false, // New property
});
```

### 2. Change Tracking
```typescript
// In editor.tsx - extend existing onUpdate handler
onUpdate: ({ editor, transaction }) => {
  // Update comment ranges when document changes
  if (!transaction.docChanged) return;

  // NEW: Mark as having unsaved changes
  editorActions.markAsChanged();

  const mapping = transaction.mapping;
  comments.forEach((comment) => {
    // ... existing comment range update logic
  });
},
```

### 3. Action Functions
```typescript
// In state/editor.ts
export const editorActions = {
  // ... existing actions
  
  markAsChanged: () => {
    const current = editorUIState.get();
    if (!current.hasUnsavedChanges && current.saveStatus !== "saving") {
      editorUIState.setKey('hasUnsavedChanges', true);
    }
  },

  markAsSaved: () => {
    editorUIState.set({
      ...editorUIState.get(),
      hasUnsavedChanges: false,
      saveStatus: "saved",
      isSaving: false,
    });
  },
  
  saveFailed: () => {
    editorUIState.setKey('isSaving', false);
    // Keep hasUnsavedChanges as true since save failed
  }
};
```

### 4. Signature/Metadata Integration
- Call `editorActions.markAsChanged()` when signature zones are modified
- Call `editorActions.markAsChanged()` when signatures are applied
- Call `editorActions.markAsChanged()` when document metadata changes

### 5. Header Display
```typescript
// In editor-header-content.tsx
const showUnsavedIndicator = hasUnsavedChanges && saveStatus !== "saving";

// Display indicator in header near save status
{showUnsavedIndicator && (
  <div className="flex items-center gap-2 text-yellow-600">
    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
    <span className="text-xs whitespace-nowrap">Unsaved changes</span>
  </div>
)}
```

## Performance Benefits
- No additional event listeners needed
- Leverages existing transaction handling
- Only runs when actual content changes occur
- Minimal performance impact (just setting a boolean flag)
- Efficient integration with existing architecture

## Integration Points
- TipTap editor: Extend existing `onUpdate` handler
- Signature system: Update state when zones/signatures change
- Metadata system: Update state when document properties change
- Save system: Update state when save operations complete
- Header display: Show indicator based on state

## Edge Cases to Handle
- Save failures should maintain unsaved changes state
- Successful saves should clear the unsaved changes state
- Concurrent changes during save operations
- Document loading should initialize state correctly
- Different save sources (content, title, signatures) should all clear the flag when successful
- Need to distinguish between content changes and other changes for accurate tracking