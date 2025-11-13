// const formulaBox = document.getElementById('formulaBox');

// function createToken(type, value) {
//   const span = document.createElement('span');
//   span.classList.add('token', type);
//   span.textContent = value;

//   const remove = document.createElement('span');
//   remove.classList.add('remove');
//   remove.textContent = ' ×';
//   remove.addEventListener('click', () => {
//     span.remove();
//   });

//   span.appendChild(remove);
//   formulaBox.appendChild(span);
// }

// // Aggregates & operators
// document.querySelectorAll('#aggregates button').forEach(btn => {
//   btn.addEventListener('click', () => createToken('aggregate', btn.textContent));
// });
// document.querySelectorAll('#operators button').forEach(btn => {
//   btn.addEventListener('click', () => createToken('operator', btn.textContent));
// });

// // Field selection
// document.getElementById('fieldSelect').addEventListener('change', (e) => {
//   if (e.target.value) createToken('field', e.target.value);
//   e.target.selectedIndex = 0; 
// });

// // Constant input
// document.getElementById('addConstant').addEventListener('click', () => {
//   const constant = document.getElementById('constant').value.trim();
//   if (!isNaN(constant) && constant !== '') {
//     createToken('constant', constant);
//     document.getElementById('constant').value = '';
//   } else {
//     alert('Enter a valid numeric constant');
//   }
// });

// // Verify formula syntax
// document.getElementById('verifyBtn').addEventListener('click', () => {
//   const tokens = Array.from(formulaBox.querySelectorAll('.token')).map(t => 
//     t.textContent.replace('×', '').trim()
//   );
//   const formula = tokens.join(' ').trim();

//   if (!formula) {
//     alert('Formula is empty. Add some fields/operators/constants first.');
//     return;
//   }

//   try {
//     new Function(`return (${formula.replace(/[^-+*/0-9().]/g, '')})`);
//     alert('Formula syntax looks valid!');
//   } catch {
//     alert('Invalid formula syntax');
//   }
// });

// // Cancel 
// document.getElementById('cancelBtn').addEventListener('click', () => {
//   formulaBox.innerHTML = '';
//   document.getElementById('formulaName').value = '';
//   document.getElementById('constant').value = '';
// });

// // Save 
// document.getElementById('saveBtn').onclick = () => {
//   const name = document.getElementById('formulaName').value.trim();

//   const tokens = Array.from(formulaBox.querySelectorAll('.token')).map(t =>
//     t.textContent.replace('×', '').trim()
//   );
//   const formula = tokens.join(' ').trim();

//   if (!name || !formula) {
//     alert('Please fill in the formula name and formula before saving.');
//     return;
//   }

//   localStorage.setItem(name, formula);
//   alert('Formula saved successfully!');

//   console.log(`Formula: ${formula}`);
// };





const formulaBox = document.getElementById('formulaBox');

let cursor = document.createElement('span');
cursor.classList.add('cursor');
formulaBox.appendChild(cursor);

// --- Create token ---
function createToken(type, value) {
  const span = document.createElement('span');
  span.classList.add('token', type);
  span.textContent = value;

  const remove = document.createElement('span');
  remove.classList.add('remove');
  remove.textContent = ' ×';
  remove.addEventListener('click', () => span.remove());
  span.appendChild(remove);

  // Insert the new token before the cursor
  formulaBox.insertBefore(span, cursor);
}


// --- Improved click handler (click anywhere between tokens) ---
formulaBox.addEventListener('click', (e) => {
  const tokens = Array.from(formulaBox.querySelectorAll('.token'));
  const clickX = e.clientX;

  // If there are no tokens, just append cursor at start
  if (tokens.length === 0) {
    formulaBox.appendChild(cursor);
    return;
  }

  // Find the closest token boundary based on click position
  let inserted = false;
  for (let i = 0; i < tokens.length; i++) {
    const rect = tokens[i].getBoundingClientRect();

    if (clickX < rect.left + rect.width / 2) {
      tokens[i].insertAdjacentElement('beforebegin', cursor);
      inserted = true;
      break;
    }
  }

  // If not inserted, place at the end
  if (!inserted) {
    formulaBox.appendChild(cursor);
  }
});


// --- Handle backspace ---
document.addEventListener('keydown', (e) => {
  if (e.key === 'Backspace' && document.activeElement === document.body) {
    const prev = cursor.previousSibling;
    if (prev && prev.classList && prev.classList.contains('token')) {
      e.preventDefault();
      prev.remove();
    }
  }
});

// --- Aggregates & operators ---
document.querySelectorAll('#aggregates button').forEach(btn => {
  btn.addEventListener('click', () => createToken('aggregate', btn.textContent));
});
document.querySelectorAll('#operators button').forEach(btn => {
  btn.addEventListener('click', () => createToken('operator', btn.textContent));
});

// --- Field selection ---
document.getElementById('fieldSelect').addEventListener('change', (e) => {
  if (e.target.value) createToken('field', e.target.value);
  e.target.selectedIndex = 0;
});

// --- Constant input ---
document.getElementById('addConstant').addEventListener('click', () => {
  const constant = document.getElementById('constant').value.trim();
  if (!isNaN(constant) && constant !== '') {
    createToken('constant', constant);
    document.getElementById('constant').value = '';
  } else {
    showToast('Enter a valid numeric constant', 'warning')
  }
});

// // --- Verify formula syntax ---
// document.getElementById('verifyBtn').addEventListener('click', () => {
//   const tokens = Array.from(formulaBox.querySelectorAll('.token')).map(t =>
//     t.textContent.replace('×', '').trim()
//   );
//   const formula = tokens.join(' ').trim();

//   if (!formula) {
//     showToast('Formula is empty.', 'warning')
//     return;
//   }

//   try {
//     new Function(`return (${formula.replace(/[^-+*/0-9().]/g, '')})`);
//     showToast('Formula syntax looks valid!', 'success')
//   } catch {
//     showToast('Invalid formula syntax', 'error')
//   }
// });

// --- Verify formula syntax with strong validation ---
document.getElementById('verifyBtn').addEventListener('click', () => {
  const rawTokens = Array.from(formulaBox.querySelectorAll('.token'));

  if (rawTokens.length === 0) {
    showToast('Formula is empty.', 'warning');
    return;
  }


  const tokens = rawTokens.map(t => {
    return {
      type: t.classList[1],          
      value: t.firstChild.textContent.trim()
    };
  });

  const isOperand = t =>
    ['field', 'constant', 'aggregate'].includes(t.type);

  const isOperator = t => t.type === 'operator';

  // 1. Operator at START validation

  if (isOperator(tokens[0])) {
    const op = tokens[0].value;
    if (!['+', '-'].includes(op)) {
      showToast(`Expression cannot start with '${op}'`, 'error');
      return;
    }
  }

  // 2. Operator at END validation

  const last = tokens[tokens.length - 1];
  if (isOperator(last)) {
    showToast(`Expression cannot end with '${last.value}'`, 'error');
    return;
  }

  // 3. Validate token-by-token relationships

  for (let i = 0; i < tokens.length - 1; i++) {
    const a = tokens[i];
    const b = tokens[i + 1];

    // Operand → Operand (missing operator)
    if (isOperand(a) && isOperand(b)) {
      showToast(`Missing operator between '${a.value}' and '${b.value}'`, 'error');
      return;
    }

    // Operator → Operator (except unary + or -)
    if (isOperator(a) && isOperator(b)) {
      if (!(i === 0 && ['+', '-'].includes(b.value))) {
        showToast(`Invalid operator sequence '${a.value}${b.value}'`, 'error');
        return;
      }
    }
  }

  // 4. Function validation (SUM(...))

  rawTokens.forEach(t => {
    if (t.classList.contains('aggregate')) {
      const funcText = t.firstChild.textContent.trim(); // e.g. SUM
      const next = t.nextSibling;

      if (!next || next.textContent.trim() !== '(') {
        return;
      }

      if (!t.value.includes('(') || !t.value.includes(')')) {
        showToast(`Function '${funcText}' must contain parentheses`, 'error');
        return;
      }

      const inner = t.value.substring(t.value.indexOf('(') + 1, t.value.lastIndexOf(')')).trim();
      if (inner === "") {
        showToast(`'${funcText}()' cannot be empty`, 'error');
        return;
      }
    }
  });

  // 5. Parentheses balance (existing)
  const formula = tokens.map(t => t.value).join(" ");
  const stripped = formula.replace(/[^-+*/0-9().]/g, '');

  let depth = 0;
  for (let i = 0; i < stripped.length; i++) {
    if (stripped[i] === '(') depth++;
    if (stripped[i] === ')') depth--;
    if (depth < 0) {
      showToast(`Syntax Error: Extra ')' at position ${i + 1}`, 'error');
      return;
    }
  }
  if (depth > 0) {
    showToast(`Syntax Error: Missing ')' — unbalanced parentheses.`, 'error');
    return;
  }

  // 6. Try evaluation (fallback)
  try {
    new Function(`return (${stripped})`);
    showToast('Formula syntax valid!', 'success');
  } catch (err) {
    const msg = err.message.includes('Unexpected token')
      ? 'Unexpected token or misplaced operator.'
      : err.message.includes('Unexpected end of input')
      ? 'Formula seems incomplete.'
      : err.message;

    showToast(`Syntax Error: ${msg}`, 'error');
  }
});



// --- Cancel ---
document.getElementById('cancelBtn').addEventListener('click', () => {
  formulaBox.innerHTML = '';
  formulaBox.appendChild(cursor);
  document.getElementById('formulaName').value = '';
  document.getElementById('constant').value = '';
});

// Save
document.getElementById('saveBtn').onclick = () => {
  // Hardcoded metadata (based on your example)
  const name = "Formula Builder";
  const description = "Create and Save Formula";
  const createdBy = "Admin"; 

  const tokens = Array.from(formulaBox.querySelectorAll('.token')).map(t =>
    t.textContent.replace('×', '').trim()
  );
  const formula = tokens.join(' ').trim();

  if (!name || !formula) {
    showToast('Please fill in the formula name and formula before saving.', 'warning')
    return;
  }

  // --- Step 1: Syntax validation ---
  try {
    // Basic syntax check: parentheses, numbers, operators
    new Function(`return (${formula.replace(/[^-+*/0-9().]/g, '')})`);
  } catch {
    showToast('Invalid formula syntax. Please fix errors before saving.', 'error')
    return; // ❌ Stop here — don't save
  }

  // --- Parse expression into tree ---
  const expressionTree = parseExpression(formula);

  // --- Build JSON ---
  const finalJson = {
    name,
    description,
    createdBy,
    expression: {
      rawExpression: formula,
      expressionTree
    }
  };

  // --- Save formatted version ---
  const formattedJson = JSON.stringify(finalJson, null, 2);
  localStorage.setItem(name, formattedJson);

  showToast('Formula JSON generated successfully!', 'success')
  console.log(formattedJson);

};


// --- Expression Parser ---
function parseExpression(expression) {
  expression = expression.replace(/\s+/g, '');

  // Constant (number)
  if (!isNaN(expression)) {
    return { type: "constant", value: Number(expression) };
  }

  // Constant like pi
  if (expression.toLowerCase() === 'pi') {
    return { type: "constant", value: 3.14 };
  }

  // Field (e.g. active)
  if (/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(expression)) {
    return { type: "field", name: expression };
  }

  // Function call: SUM(...), AVG(...), etc.
  const funcMatch = expression.match(/^([A-Z]+)\((.*)\)$/);
  if (funcMatch) {
    return {
      type: "function",
      name: funcMatch[1],
      args: [parseExpression(funcMatch[2])]
    };
  }

  // Remove outer parentheses if they enclose entire expression
  if (expression.startsWith('(') && expression.endsWith(')')) {
    return parseExpression(expression.slice(1, -1));
  }

  // Operator (+, -, *, /)
  const operatorMatch = findMainOperator(expression);
  if (operatorMatch) {
    const { operator, left, right } = operatorMatch;
    return {
      type: "operator",
      value: operator,
      operands: [parseExpression(left), parseExpression(right)]
    };
  }

  return { type: "unknown", value: expression };
}

// --- Find main operator (respecting parentheses) ---
function findMainOperator(expr) {
  let depth = 0;
  const operators = ['+', '-', '*', '/'];
  for (let i = expr.length - 1; i >= 0; i--) {
    const ch = expr[i];
    if (ch === ')') depth++;
    else if (ch === '(') depth--;
    else if (depth === 0 && operators.includes(ch)) {
      return {
        operator: ch,
        left: expr.slice(0, i),
        right: expr.slice(i + 1)
      };
    }
  }
  return null;
}

// --- Toast Notification ---
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;

  document.body.appendChild(toast);

  // Trigger fade-in animation
  setTimeout(() => toast.classList.add('show'), 100);

  // Remove after 5 seconds
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}


