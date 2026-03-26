# Bug Fix: React Hooks Error in Chatbot Component

## Error Description
```
Uncaught Error: Rendered more hooks than during the previous render.
```

## Root Cause

**Violation of React's Rules of Hooks**: The Chatbot component had a conditional early return BEFORE all hooks were called.

### Problematic Code (BEFORE):
```typescript
export function Chatbot() {
  const { profile } = useAuth();           // Hook 1
  const [isOpen, setIsOpen] = useState();  // Hook 2
  const [language, setLanguage] = useState(); // Hook 3
  // ... more hooks ...
  
  // ❌ WRONG: Early return BEFORE useEffect hook
  if (!profile || profile.role !== 'student') {
    return null;
  }
  
  // Hook called AFTER conditional return
  useEffect(() => { ... }, [messages]);    // Hook N - NOT ALWAYS CALLED!
}
```

### Why This Causes Error:

1. **First render** (profile is null):
   - Hooks 1-6 are called
   - Early return happens
   - useEffect is NOT called
   - Total hooks: 6

2. **Second render** (profile is loaded):
   - Hooks 1-6 are called
   - Early return does NOT happen (student role)
   - useEffect IS called
   - Total hooks: 7

3. **React Error**: Number of hooks changed between renders!

## Solution

**Move the conditional return AFTER all hooks are called.**

### Fixed Code (AFTER):
```typescript
export function Chatbot() {
  const { profile } = useAuth();           // Hook 1
  const [isOpen, setIsOpen] = useState();  // Hook 2
  const [language, setLanguage] = useState(); // Hook 3
  // ... more hooks ...
  
  // All hooks called first
  useEffect(() => { ... }, [messages]);    // Hook N - ALWAYS CALLED
  
  // ✅ CORRECT: Early return AFTER all hooks
  if (!profile || profile.role !== 'student') {
    return null;
  }
  
  // Rest of component logic...
}
```

### Why This Works:

1. **Every render** (regardless of profile):
   - All hooks (1-N) are ALWAYS called
   - Same number of hooks every time
   - React is happy!

2. **Conditional rendering** still works:
   - If not student: return null (no UI)
   - If student: render chatbot UI

## React Rules of Hooks

**Rule**: Hooks must be called in the same order on every render.

**Don't**:
- ❌ Call hooks inside conditions
- ❌ Call hooks inside loops
- ❌ Call hooks after early returns

**Do**:
- ✅ Call hooks at the top level
- ✅ Call hooks in the same order
- ✅ Put conditions AFTER all hooks

## File Changed

**File**: `src/components/common/Chatbot.tsx`

**Change**: Moved the conditional return from line 69 to line 79 (after useEffect hook).

## Testing

After fix:
- ✅ No React hooks error
- ✅ Chatbot still only visible to students
- ✅ Chatbot works correctly for students
- ✅ No chatbot for admin/co-admin
- ✅ Lint passes with no errors

## Lesson Learned

When implementing role-based visibility:
1. Call all hooks first
2. Then check conditions
3. Then return null if needed

This ensures React's hook order remains consistent across all renders.

---

**Status**: ✅ FIXED
**Date**: 2026-01-19
