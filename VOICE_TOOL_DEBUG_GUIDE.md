# Voice Tool Debugging Guide 🎤

## Fixed Issues ✅

### 1. **Document Content Structure Simplified**
- **Before:** Complex ProseMirror JSON with nested objects
- **After:** Simple HTML strings
- **Why:** Your existing documents already use HTML (screenshot showed `<h2>Sample Master Services Agreement...</h2>`)

```typescript
// OLD (Complex JSON - REMOVED)
const firContent = {
  type: 'doc',
  content: [
    { type: 'heading', attrs: { level: 1 }, content: [...] },
    // 200+ lines of nested JSON
  ]
}

// NEW (Simple HTML)
const firContent = `
<h1>FIRST INFORMATION REPORT (FIR)</h1>
<p><strong>Police Station:</strong> [To be filled]</p>
...
`
```

### 2. **Tool Handler Fixed**
- **Issue:** Incorrect payload parsing
- **Fix:** Proper extraction of `arguments.raw_arguments`

```typescript
// BEFORE (Wrong)
const payload = JSON.parse(data.payload);
const { title } = payload.arguments.raw_arguments;

// AFTER (Correct)
const payload = JSON.parse(data.payload);
const args = payload.arguments?.raw_arguments || {};
const { title, complainantName, incidentType } = args;
```

### 3. **Enhanced Logging**
- Added `[VOICE TOOL]` prefix to all console logs
- Log every step of execution
- Track payload structure, args extraction, CloudStore operations

## Why Tool Might Not Execute 🔍

### Check #1: UpliftAI Assistant Configuration
**Problem:** Tool might not be configured in UpliftAI dashboard

**Solution:**
1. Go to UpliftAI dashboard: https://upliftai.org/
2. Open your assistant (ID: `514d0240-9a48-4055-aaeb-6009a7334ac0`)
3. Check if `create_fir_document` tool is added to assistant's available tools
4. **IMPORTANT:** Tool must be enabled in assistant settings, not just passed from client

### Check #2: Tool Description Quality
**Current description:**
```typescript
description: 'Creates a new FIR (First Information Report) document in the user\'s vault. Use this when the user asks to create a police report, FIR, or first information report.'
```

**Test phrases:**
- "Create a police report"
- "Make a new FIR"
- "Generate first information report"
- "I need to file an FIR for theft"

### Check #3: Required Parameters
Tool requires `title` parameter. Make sure user query includes enough info:

**Good queries:**
- ✅ "Create FIR for theft case"
- ✅ "Make a police report titled theft at my shop"

**Bad queries:**
- ❌ "Create FIR" (no title info)
- ❌ "Make report" (too vague)

## Debugging Steps 📋

### Step 1: Open Console
1. Open voice dialog
2. Open browser DevTools (F12)
3. Go to Console tab
4. Look for these logs:

```
=== VOICE DIALOG OPENED ===
🔧 Voice Tools Available: 1
🔧 Tool Names: ['create_fir_document']
🔌 [VOICE DIALOG] Connecting to assistant: 514d0240-9a48-4055-aaeb-6009a7334ac0
📡 [VOICE DIALOG] Session API response status: 200
✅ [VOICE DIALOG] Session created: { hasToken: true, wsUrl: 'wss://...' }
🔌 [VOICE DIALOG] Connection changed: { connected: true, agentIdentity: '...' }
```

### Step 2: Test Voice Command
Say: **"Create a police report for theft at my house"**

Expected logs:
```
🎤 [VOICE TOOL] create_fir_document CALLED!
📦 [VOICE TOOL] Raw data received: { ... }
📄 [VOICE TOOL] Parsed payload: { arguments: { raw_arguments: { title: 'FIR - Theft Case' } } }
✅ [VOICE TOOL] Extracted arguments: { title: 'FIR - Theft Case', complainantName: undefined, incidentType: 'Theft' }
👤 [VOICE TOOL] User info: { id: '...', name: '...' }
🆔 [VOICE TOOL] Generated document ID: XYZ123
📝 [VOICE TOOL] FIR template generated, length: 1234
📊 [VOICE TOOL] Document object created: { ... }
📊 [VOICE TOOL] Checking CloudStore availability...
✅ [VOICE TOOL] CloudStore is available, accessing documents collection...
💾 [VOICE TOOL] Inserting document into CloudStore...
✅ [VOICE TOOL] Document inserted successfully into CloudStore!
🔔 [VOICE TOOL] Showing toast notification...
🎉 [VOICE TOOL] Returning success response: { result: { success: true, ... } }
```

### Step 3: If Tool Never Executes

**Scenario A: No tool logs appear**
- **Problem:** Tool not being called by assistant
- **Check:** UpliftAI assistant configuration (dashboard)
- **Fix:** Add tool to assistant in UpliftAI platform

**Scenario B: Connection logs only**
- **Problem:** Assistant not recognizing command
- **Check:** Your voice clarity, command phrasing
- **Try:** More explicit command like "Use the create FIR document tool"

**Scenario C: Tool logs appear but fail**
- **Problem:** Runtime error (auth, cloudstore, etc.)
- **Check:** Error logs in console
- **Common issues:**
  - CloudStore not initialized: Check `localStorage.getItem('lexa_user_data')`
  - Auth missing: Make sure user is logged in
  - Network error: Check CloudStore connection

## Testing Without Voice 🧪

You can test the tool handler directly in console:

```javascript
// Get the tool handler
const toolHandler = voiceTools[0].handler;

// Mock data (same structure UpliftAI sends)
const mockData = {
  requestId: 'test-123',
  callerIdentity: 'user',
  payload: JSON.stringify({
    arguments: {
      raw_arguments: {
        title: 'Test FIR - Theft Case',
        complainantName: 'John Doe',
        incidentType: 'Theft'
      }
    }
  }),
  responseTimeout: 15
};

// Call handler
toolHandler(mockData).then(result => {
  console.log('Tool result:', JSON.parse(result));
});
```

## Common Errors & Fixes 🔧

### Error: "User not authenticated"
```
❌ [VOICE TOOL] User not authenticated - lexa_user_data not found in localStorage
```
**Fix:** Make sure user is logged in. Check:
```javascript
console.log('Auth data:', localStorage.getItem('lexa_user_data'));
```

### Error: "CloudStore not available"
```
❌ [VOICE TOOL] CloudStore is NULL or undefined!
```
**Fix:** CloudStore initialization issue. Check:
```javascript
import cloudStore from '@/lib/cloudstore';
console.log('CloudStore:', cloudStore);
```

### Error: "Title is required"
```
Error: Title is required and must be a string
```
**Fix:** Assistant didn't extract title from command. Try more explicit phrasing.

## UpliftAI Documentation Notes 📚

From `@upliftai/assistants-react` README:

### Tool Structure
```typescript
interface ToolConfig {
  name: string;                    // Unique tool identifier
  description: string;             // How/when to use tool
  parameters: {
    type: 'object';
    properties: Record<string, ParameterConfig>;
    required?: string[];
  };
  timeout: number;                 // Seconds
  handler: (data: ToolInvocationData) => Promise<string>;
}
```

### Payload Structure
```typescript
interface ToolInvocationData {
  requestId: string;
  callerIdentity: string;
  payload: string;  // JSON string to parse
  responseTimeout: number;
}

// Parsed payload format:
{
  arguments: {
    raw_arguments: {
      [paramName]: value,
      ...
    }
  }
}
```

### Return Format
Handler must return JSON string:
```typescript
return JSON.stringify({
  result: { ... },                    // Tool execution result
  presentationInstructions: "..."    // How AI should present result to user
});
```

## Next Steps 🚀

1. **Test the tool:**
   - Open voice dialog
   - Say: "Create a police report for theft"
   - Check console for logs

2. **If tool doesn't execute:**
   - Verify assistant configuration on UpliftAI dashboard
   - Check if tool is enabled for your assistant
   - Try different phrasings

3. **Monitor CloudStore:**
   - After tool executes, check CloudStore DB
   - Verify document was inserted
   - Check document structure matches expected format

4. **Adjust based on behavior:**
   - If AI doesn't recognize command → improve tool description
   - If tool fails → check error logs
   - If document wrong format → verify template HTML

## Contact UpliftAI Support 💬

If tool still doesn't work after these checks:
- Email: zaid.qureshi94@gmail.com (package maintainer)
- Include:
  - Assistant ID
  - Tool configuration
  - Console logs
  - Voice commands tested
