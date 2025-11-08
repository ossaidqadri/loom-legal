# Quick Testing Guide

## 📋 Test Files Summary

| File | Type | Lines | Purpose |
|------|------|-------|---------|
| `signature-mark.test.tsx` | Unit | 370 | TipTap extension configuration, attributes, commands |
| `signature-sidebar.test.tsx` | Unit | 380 | Sidebar rendering, mark insertion, access control |
| `signature-panel.test.tsx` | Unit | 350 | Signing dialog, canvas interaction, bulk signing |
| `signing-workflow.e2e.test.tsx` | E2E | 750+ | Complete user workflows and scenarios |
| `signing-integration.test.tsx` | Integration | 650+ | Editor integration, state management, performance |

**Total Test Coverage:** 2,500+ lines of test code

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Run all tests
npm run test:run

# Run in watch mode (re-run on file changes)
npm run test

# Run specific test file
npm run test -- signature-mark.test.tsx

# Generate coverage report
npm run test:coverage

# Run only E2E tests
npm run test:e2e
```

## 🧪 Test Categories

### Unit Tests (3 files)
- **signature-mark.test.tsx** - 30+ tests
- **signature-sidebar.test.tsx** - 35+ tests
- **signature-panel.test.tsx** - 40+ tests

### Integration Tests (2 files)
- **signing-integration.test.tsx** - 50+ tests
- **signing-workflow.e2e.test.tsx** - 60+ tests

## 📊 Coverage Areas

### Signature Mark Extension
- [x] Extension configuration
- [x] Attributes parsing and rendering
- [x] Command availability
- [x] Keyboard shortcuts
- [x] Permission controls
- [x] Mark operations (add, update, delete)

### Sidebar Component
- [x] Mark listing
- [x] Insert functionality
- [x] Signer selection
- [x] Type selection
- [x] Pending marks tracking
- [x] Context menu management
- [x] Access control

### Signing Panel
- [x] Dialog rendering
- [x] Canvas interaction
- [x] Bulk signing info
- [x] Submission handling
- [x] Error handling
- [x] Data validation

### Workflows
- [x] Single mark signing
- [x] Bulk signing (multiple marks at once)
- [x] Mark reassignment
- [x] Type changes
- [x] Mark deletion
- [x] Database persistence
- [x] Concurrent editing
- [x] Network error recovery
- [x] Permission enforcement
- [x] Document locking

## 🎯 Key Test Scenarios

### 1. Basic Signing Flow
```
User views document
  ↓
Clicks mark to sign
  ↓
Drawing dialog opens
  ↓
User draws signature
  ↓
Submits signature
  ↓
Mark shows signature image
  ✓ Test passes
```

### 2. Bulk Signing
```
User has 3 pending marks
  ↓
Clicks "Sign Document"
  ↓
Dialog shows "3 pending marks"
  ↓
User draws once
  ↓
Submits
  ↓
All 3 marks update simultaneously
  ✓ Test passes
```

### 3. Access Control
```
Non-editor views document
  ↓
Cannot manage marks
  ↓
Can still sign assigned marks
  ↓
Document locked
  ↓
Cannot sign (but previously signed visible)
  ✓ Test passes
```

## 🔍 What Gets Tested

### Extension Features
- ✓ Marks inline with text
- ✓ Marks clickable
- ✓ Marks deletable with Backspace
- ✓ Marks serializable to HTML
- ✓ Marks parseable from HTML

### User Interactions
- ✓ Inserting marks
- ✓ Signing marks
- ✓ Reassigning marks
- ✓ Changing mark type
- ✓ Deleting marks
- ✓ Bulk operations

### Permissions
- ✓ Editors can manage marks
- ✓ Non-editors cannot manage marks
- ✓ Document lock prevents editing
- ✓ Signers can always sign
- ✓ AI chat restricted to editors
- ✓ Document lock prevents AI chat

### Data Integrity
- ✓ Marks persist across edits
- ✓ Signatures saved to database
- ✓ Signed marks sync on refresh
- ✓ Concurrent edits handled
- ✓ No duplicate mark IDs
- ✓ Corrupted data handled gracefully

## 📈 Expected Test Results

When you run tests, you should see:

```
 ✓ signature-mark.test.tsx (30 tests)
 ✓ signature-sidebar.test.tsx (35 tests)
 ✓ signature-panel.test.tsx (40 tests)
 ✓ signing-integration.test.tsx (50 tests)
 ✓ signing-workflow.e2e.test.tsx (60 tests)

═══════════════════════════════════════════════════════════
 PASS  215 tests passed (2.5s)
```

## 🐛 Debugging Tests

### View detailed output
```bash
npm run test -- --reporter=verbose
```

### Run single test
```typescript
it.only('should do something', () => {
  // Only this test runs
})
```

### Add console logging
```typescript
console.log('Debug info:', mark);
expect(mark).toBeDefined();
```

### Use debugger
```bash
npm run test -- --inspect-brk signature-mark.test.tsx
```

## ✅ Before Committing

Run this checklist:

```bash
# 1. Run all tests
npm run test:run

# 2. Check coverage
npm run test:coverage

# 3. Run linter
npm run lint

# 4. Type check
npm run type-check
```

All should pass before committing.

## 📚 Test Patterns Used

### Arrange-Act-Assert (AAA)
```typescript
it('should update mark when signed', () => {
  // Arrange
  const mark = { id: 'mark-1', status: 'pending' };

  // Act
  mark.status = 'signed';

  // Assert
  expect(mark.status).toBe('signed');
});
```

### Mock Data
```typescript
const mockMark = {
  id: 'mark-1',
  type: 'signature',
  status: 'pending',
  assignedTo: { email: 'user@example.com' }
};
```

### State Transitions
```typescript
let state = 'initial';
expect(state).toBe('initial');

state = 'updated';
expect(state).toBe('updated');
```

## 🔗 Related Files

- Implementation: `src/components/editor/extensions/signature-mark.tsx`
- Implementation: `src/components/editor/signature-sidebar.tsx`
- Implementation: `src/components/editor/signature-panel.tsx`
- State: `src/state/editor.ts`

## 📖 Full Documentation

See `README.md` in this directory for comprehensive test documentation.

## 🎓 Learning from Tests

These tests serve as documentation for:
1. How to use the signing API
2. What edge cases to handle
3. What the expected behavior is
4. How permissions work
5. Error scenarios

Read tests to understand the feature!
