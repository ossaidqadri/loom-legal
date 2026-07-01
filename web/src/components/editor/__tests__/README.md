# Signing Functionality Tests

This directory contains comprehensive unit tests, integration tests, and end-to-end tests for the document signing functionality.

## Test Files Overview

### 1. **signature-mark.test.tsx**
Tests for the TipTap signature mark extension.

**Coverage:**
- Extension configuration (name, inline, atomic, selectable, draggable)
- All attributes (id, type, label, assignedTo, status, signature)
- Attribute parsing and rendering (HTML serialization)
- Custom commands (insertSignatureMark, updateSignatureMark, removeSignatureMark)
- Keyboard shortcuts (Backspace to delete)
- Node view rendering
- Permission checks using window flags
- Mark operations (reassign, change type, delete)

**Key Tests:**
- ✓ Extension configuration is correct
- ✓ Attributes parse correctly from HTML
- ✓ Commands are available and callable
- ✓ Backspace deletes the mark
- ✓ Signed/pending states render correctly
- ✓ Permission flags control context menu visibility

**Run:**
```bash
npm run test -- signature-mark.test.tsx
```

### 2. **signature-sidebar.test.tsx**
Tests for the SignatureSidebar component that manages mark insertion and viewing.

**Coverage:**
- Component rendering and header
- Mark count display
- Sidebar opening/closing
- Insert Signature Mark section (conditional rendering)
- Signer selection dropdown
- Signature type buttons (Signature/Initial)
- "Insert at Cursor" button
- Pending marks section for current user
- Document marks list
- Access control (editors only for management)
- User interactions (clicks, selects)
- Edge cases (empty lists, unassigned marks, mixed signers)

**Key Tests:**
- ✓ Shows "Insert Signature Mark" section only for editors
- ✓ Lists pending signers in dropdown
- ✓ Shows "Your Pending Signatures" only for marks assigned to current user
- ✓ Displays all marks in "Marks in Document" section
- ✓ Context menu disabled for non-editors
- ✓ Mark management disabled when document locked
- ✓ Handles empty states gracefully

**Run:**
```bash
npm run test -- signature-sidebar.test.tsx
```

### 3. **signature-panel.test.tsx**
Tests for the SignaturePanel dialog where users draw signatures.

**Coverage:**
- Dialog rendering (open/close states)
- Signature type display
- Bulk signing information message
- Canvas interaction
- Action buttons (Save, Cancel)
- Error handling (missing context, invalid data)
- Callbacks (onClose, onSignatureComplete)
- Data validation
- Dialog styling and accessibility
- Edge cases (long emails, missing data, rapid submissions)
- Bulk signing integration

**Key Tests:**
- ✓ Shows "Draw your signature" vs "Draw your initials" based on type
- ✓ Displays bulk signing message with correct count
- ✓ Uses singular "mark" vs plural "marks" correctly
- ✓ Save button disabled when canvas empty
- ✓ Handles missing signatureContext gracefully
- ✓ Calls onSignatureComplete with correct data
- ✓ Shows different message for document locked vs editor access required

**Run:**
```bash
npm run test -- signature-panel.test.tsx
```

### 4. **signing-workflow.e2e.test.tsx**
End-to-end tests simulating complete user workflows.

**Coverage:**
- **Single Mark Signing:** Insert → Click → Sign → Verify
- **Bulk Signing:** Multiple marks → One signature → Apply to all
- **Mark Management:** Insert, reassign, change type, delete, unassigned
- **Access Control:** Editor restrictions, document lock restrictions, AI chat restrictions
- **Persistence:** Database sync, concurrent edits, refresh recovery
- **Error Recovery:** Network errors, failed submissions, partial bulk signing
- **Performance:** Large mark lists, efficient updates using O(n) algorithms

**Key Tests:**
- ✓ Complete workflow from insertion to signed mark
- ✓ Bulk signing applies single signature to multiple marks
- ✓ Non-editors cannot manage marks but can sign them
- ✓ Document lock prevents all editing including AI chat
- ✓ Signatures persist to database and sync on refresh
- ✓ Network errors can be recovered from with retry
- ✓ 50+ marks handled efficiently

**Scenarios:**
1. **Single Sign:** User clicks mark → signs → mark shows signature image
2. **Bulk Sign:** User clicks "Sign Document" → signs once → all pending marks update
3. **Reassign:** Right-click mark → select new signer → mark updates
4. **Type Change:** Change signature ↔ initial from context menu
5. **Delete Mark:** Right-click → Delete → mark removed from document
6. **Lock Document:** Owner locks → no editing → signers can still sign
7. **AI Chat Locked:** Document locked → Ask Loom Legal disabled with reason message

**Run:**
```bash
npm run test:e2e  # Run only E2E tests
npm run test -- signing-workflow.e2e.test.tsx
```

### 5. **signing-integration.test.tsx**
Integration tests for signing with the complete editor component.

**Coverage:**
- Mark insertion and inline display
- Mark rendering as clickable badges
- Visual updates when signed (pending blue → signed green)
- Mark persistence across editor operations
- Signing flow integration with panel
- Signature completion and mark update
- Database sync on page load
- Sidebar integration with editor
- State management (nanostores)
- Permission integration
- Error boundaries
- Performance with large mark counts

**Key Tests:**
- ✓ Mark displays inline with text as styled badge
- ✓ Mark appearance changes from blue (pending) to green (signed)
- ✓ Signature image displays in signed mark
- ✓ Marks preserved during other editor edits
- ✓ Sidebar lists all marks and tracks pending counts
- ✓ Sidebar updates when mark is signed
- ✓ State context cleared after signature submission
- ✓ Permission changes disable mark management correctly
- ✓ Corrupted marks don't crash editor
- ✓ Duplicate mark IDs prevented

**Run:**
```bash
npm run test -- signing-integration.test.tsx
```

## Running Tests

### Run all tests:
```bash
npm run test:run
```

### Run tests in watch mode:
```bash
npm run test
```

### Run specific test file:
```bash
npm run test -- signature-mark.test.tsx
```

### Run tests matching pattern:
```bash
npm run test -- --grep "signing workflow"
```

### Generate coverage report:
```bash
npm run test:coverage
```

### Run only E2E tests:
```bash
npm run test:e2e
```

## Test Structure

Each test file follows this pattern:

```typescript
describe('Component/Feature Name', () => {
  describe('Category 1', () => {
    it('should do X', () => {
      // Arrange
      // Act
      // Assert
      expect(...).toBe(...)
    })
  })
})
```

## Key Testing Patterns

### 1. Permission Testing
```typescript
const canEdit = false;
const isDocumentLocked = false;

// Check if user can manage marks
const canManageMarks = canEdit && !isDocumentLocked;
expect(canManageMarks).toBe(false);
```

### 2. Mark Operations
```typescript
// Insert mark
const mark = { id: 'mark-1', type: 'signature', status: 'pending' };

// Update mark
const updated = { ...mark, status: 'signed', signature: signatureData };

// Delete mark
const remaining = marks.filter(m => m.id !== markToDelete);
```

### 3. Bulk Signing
```typescript
const pendingMarkIds = ['mark-1', 'mark-2', 'mark-3'];
const signatureContext = {
  bulkSign: true,
  pendingMarkIds,
  markId: pendingMarkIds[0]
};
```

### 4. State Management
```typescript
// Track signing panel state
let signatureContext = { type: 'signature', email: 'user@example.com', markId: 'mark-1' };
let isOpen = true;

// After submission
signatureContext = null;
isOpen = false;
```

## Code Coverage Goals

- **Statements:** 85%+
- **Branches:** 80%+
- **Functions:** 85%+
- **Lines:** 85%+

## Common Test Scenarios

### Scenario: Simple Mark Signing
1. User views document with pending mark
2. User clicks mark (inline or from sidebar)
3. Signing dialog opens
4. User draws signature on canvas
5. User clicks Save/Submit
6. Mark updates to show signature image
7. Mark status changes to 'signed'
8. Database updated with signature

### Scenario: Bulk Signing
1. User has 5 pending marks
2. User clicks "Sign Document" button
3. First pending mark selected
4. Dialog shows "This signature will be applied to all 5 pending marks"
5. User draws signature once
6. User submits
7. All 5 marks update simultaneously
8. All show same signature image

### Scenario: Access Control
1. Non-editor views document
2. Cannot see "Insert Signature Mark" section
3. Cannot right-click marks for context menu
4. Cannot use Ask Loom Legal in AI panel
5. Can still see marks and sign them
6. When document locked:
   - Owners/editors cannot manage marks
   - Signers can still sign
   - AI Chat shows "Document is locked" message

## Mocking Strategy

### Mocked Dependencies
- `@nanostores/react` - useStore hook
- `@/state/editor` - editorUIState, editorInstance, editorActions
- `@/state/auth` - $auth store with user data
- TipTap editor - Basic editor operations

### Mock Data Examples
```typescript
// User
{ id: 'user-1', email: 'user@example.com', name: 'Test User' }

// Mark
{
  id: 'mark-1',
  type: 'signature' | 'initial',
  status: 'pending' | 'signed',
  assignedTo: { email: 'signer@example.com' },
  signature?: { ... }
}

// Signature Request
{ id: '1', email: 'signer@example.com', status: 'pending' | 'signed' }
```

## Debugging Tips

### View test output:
```bash
npm run test -- --reporter=verbose signature-mark.test.tsx
```

### Run single test:
```typescript
it.only('should do X', () => {
  // Only this test runs
})
```

### Skip test:
```typescript
it.skip('should do X', () => {
  // This test is skipped
})
```

### Debug mode:
```bash
npm run test -- --inspect-brk
```

## Adding New Tests

When adding tests for new signing features:

1. Add to appropriate test file
2. Follow existing naming conventions
3. Test happy path and error cases
4. Include edge cases
5. Document assumptions in comments
6. Update this README with coverage info

## CI/CD Integration

Tests run on:
- **Pre-commit:** Optional (via husky)
- **Pull Request:** All tests must pass
- **Deploy:** Coverage report generated
- **Schedule:** Nightly full test run

## Known Limitations

- Canvas drawing simulation: Tests verify state changes, not actual canvas rendering
- TipTap editor: Uses mocked version, not full editor instance
- Network calls: Mocked with vi.fn()
- Async operations: May need explicit waitFor() in some cases

## Related Documentation

- [Signing Implementation Guide](../../SIGNING.md)
- [Architecture Documentation](../../docs/architecture.md)
- [State Management](../../docs/state-management.md)
- [Access Control](../../docs/access-control.md)
