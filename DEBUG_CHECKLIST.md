# Voice Tool Not Executing - Debug Checklist 🔍

## Step 1: Browser Console Check ⚠️

Open DevTools (F12) and check for these logs:

### When Opening Voice Dialog:
```
=== VOICE DIALOG OPENED ===
🔧 Voice Tools Available: 1
🔧 Tool Names: ['create_fir_document']
```
**❓ Mil raha hai yeh log?** □ Yes □ No

### When Connecting:
```
🔌 [VOICE DIALOG] Connecting to assistant: 514d0240-9a48-4055-aaeb-6009a7334ac0
📡 [VOICE DIALOG] Session API response status: 200
✅ [VOICE DIALOG] Session created
🔌 [VOICE DIALOG] Connection changed: { connected: true, agentIdentity: '...' }
```
**❓ Connected successfully?** □ Yes □ No

### When Saying Command:
```
🎤 [VOICE TOOL] create_fir_document CALLED!
```
**❓ Yeh log aa raha hai?** □ Yes □ No

---

## Step 2: Test Different Commands 🗣️

Try these commands **exactly**:

1. **Simple:**
   ```
   "Create FIR"
   ```

2. **With Details:**
   ```
   "Create a police report for theft"
   ```

3. **Very Explicit:**
   ```
   "Use the create FIR document tool"
   ```

4. **Direct Tool Call:**
   ```
   "Call the create_fir_document function with title FIR theft case"
   ```

**❓ Koi bhi command kaam kiya?** □ Yes □ No

---

## Step 3: Check Assistant Configuration 🤖

UpliftAI Platform pe:

### Tool Status:
- **❓ Tool added hai panel pe?** □ Yes □ No
- **❓ Tool enabled hai?** □ Yes □ No
- **❓ Assistant pe attached hai tool?** □ Yes □ No

### Assistant Settings:
- **❓ Assistant type:** □ Public □ Private
- **❓ Voice enabled:** □ Yes □ No
- **❓ Tools enabled in settings:** □ Yes □ No

---

## Step 4: Common Issues & Fixes 🔧

### Issue A: Tool Never Called (No logs)
**Symptoms:**
- AI responds but tool nahi chalta
- No `[VOICE TOOL]` logs in console
- AI just talks, doesn't execute

**Causes:**
1. Tool not configured on UpliftAI dashboard
2. Tool description unclear for AI
3. Assistant not recognizing command

**Fix:**
- ✅ Verify tool in dashboard
- ✅ Improve tool description
- ✅ Use explicit commands

### Issue B: Tool Called But Fails
**Symptoms:**
- `🎤 [VOICE TOOL] create_fir_document CALLED!` appears
- Error logs follow
- No document created

**Causes:**
1. CloudStore not initialized
2. User not authenticated
3. Payload parsing error

**Fix:**
- Check `localStorage.getItem('lexa_user_data')`
- Verify CloudStore connection
- Check error logs

### Issue C: Connection Issues
**Symptoms:**
- Dialog opens but no connection
- No agent participant
- Stuck on "Connecting..."

**Causes:**
1. Invalid assistant ID
2. Network issues
3. Session creation failed

**Fix:**
- Verify assistant ID
- Check network tab
- Try refresh

---

## Step 5: Manual Testing 🧪

Run this in browser console:

```javascript
// 1. Check if tools are loaded
console.log('Tools:', window.__VOICE_TOOLS__);

// 2. Check CloudStore
console.log('CloudStore:', cloudStore);

// 3. Check Auth
console.log('Auth:', localStorage.getItem('lexa_user_data'));

// 4. Test Tool Handler Directly
const mockData = {
  requestId: 'test-123',
  callerIdentity: 'user',
  payload: JSON.stringify({
    arguments: {
      raw_arguments: {
        title: 'Test FIR - Manual Test'
      }
    }
  }),
  responseTimeout: 15
};

// Import and test
import('./src/components/voice/voice-tools').then(module => {
  const handler = module.voiceTools[0].handler;
  handler(mockData).then(result => {
    console.log('✅ Tool Result:', JSON.parse(result));
  }).catch(err => {
    console.error('❌ Tool Error:', err);
  });
});
```

---

## Debugging Results 📊

### What I Found:

**Console Logs Show:**
```
[Write what you see in console]
```

**Error Messages:**
```
[Copy exact error messages]
```

**AI Response:**
```
[What does AI say when you ask to create FIR?]
```

**Tool Status:**
```
□ Tool registered in code
□ Tool visible in UpliftAI dashboard
□ Tool being called by AI
□ Tool executing successfully
```

---

## Next Steps Based on Results 🎯

### If NO tool logs appear:
→ **Problem:** AI not recognizing tool
→ **Action:** Check UpliftAI dashboard tool configuration

### If tool logs appear but fail:
→ **Problem:** Runtime error in handler
→ **Action:** Check error logs, verify CloudStore/Auth

### If tool works but no document:
→ **Problem:** CloudStore insertion failing
→ **Action:** Check CloudStore connection, database

### If nothing works:
→ **Problem:** Something fundamentally wrong
→ **Action:** Contact UpliftAI support with logs

---

## Quick Test - Simple Tool 🚀

Let's add a VERY simple test tool:

### Tool Name:
```
test_tool
```

### Description:
```
A simple test tool. Call this when user says "test tool".
```

### Timeout:
```
5000
```

### Parameters:
```json
{
  "type": "object",
  "properties": {
    "message": {
      "type": "string",
      "description": "Any message from user"
    }
  },
  "required": ["message"]
}
```

If this simple tool works → FIR tool ka issue hai
If this also doesn't work → Configuration problem hai

---

## Support Contact 📧

If nothing works:

**UpliftAI Support:**
- Email: founders@upliftai.org
- Package Maintainer: zaid.qureshi94@gmail.com

**Include in Email:**
1. Assistant ID
2. Tool configuration (JSON)
3. Console logs (screenshots)
4. What commands you tried
5. What AI responded

---

## Most Likely Issue ⚠️

Based on symptoms "AI jo hai na wou tool use kar nahi rahi":

**90% Chance:** Tool not properly configured on UpliftAI dashboard
- Tool parameters might be wrong format
- Tool not attached to assistant
- Tool description too vague for AI

**10% Chance:** Client-side tool registration issue
- Tools not being passed correctly to UpliftAIRoom
- Handler function not accessible

**Fix Priority:**
1. ✅ Verify tool in dashboard (check exact JSON format)
2. ✅ Test with simple "test_tool" first
3. ✅ Check console for ANY tool-related logs
4. ✅ Contact UpliftAI support if still stuck
