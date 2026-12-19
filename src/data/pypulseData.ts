import type {
  CodeSnapshot,
  CurriculumModule,
  DiagnosticChallenge,
  FlashcardItem,
  MentorMessage,
  ParsonsDrill,
  SquadMember,
  SquadPost,
  TracebackCase,
} from '../types.ts';

export const CURRICULUM_MODULES: CurriculumModule[] = [
  {
    slug: 'module-1-fundamentals',
    moduleNumber: 1,
    moduleLabel: 'Module 1: Fundamentals',
    projectTitle: 'Order Total Calculator',
    endpointSummary: 'calculate_total(items)',
    description:
      'Write a clean Python function that loops over order prices, skips zero or negative entries, and returns the integer total.',
    defaultFile: 'main.py',
    files: {
      'main.py': `def calculate_total(prices: list[int]) -> int:
    total = 0
    for price in prices:
        if price > 0:
            total += price
    return total`,
      'test_main.py': `from main import calculate_total

def test_positive_prices():
    assert calculate_total([12, 8, 5]) == 25

def test_ignores_negatives():
    assert calculate_total([10, -4, 5]) == 15`,
    },
    previousWorkingFiles: {
      'main.py': `def calculate_total(prices: list[int]) -> int:
    total = 0
    for price in prices:
        if price > 0:
            total += price
    return total`,
      'test_main.py': `from main import calculate_total

def test_positive_prices():
    assert calculate_total([12, 8, 5]) == 25

def test_ignores_negatives():
    assert calculate_total([10, -4, 5]) == 15`,
    },
  },
  {
    slug: 'module-2-safe-parsing',
    moduleNumber: 2,
    moduleLabel: 'Module 2: Safe Parsing',
    projectTitle: 'Task Priority Parser',
    endpointSummary: 'count_urgent(tasks)',
    description:
      'Safely inspect incoming task dictionaries with .get() so missing optional keys never raise KeyError.',
    defaultFile: 'main.py',
    files: {
      'main.py': `def count_urgent(tasks: list[dict]) -> int:
    urgent = 0
    for task in tasks:
        if task.get("archived"):
            continue
        if task.get("priority") == "high":
            urgent += 1
    return urgent`,
      'test_main.py': `from main import count_urgent

def test_handles_missing_priority():
    assert count_urgent([{"title": "Docs"}]) == 0

def test_counts_active_high():
    assert count_urgent([{"priority": "high"}]) == 1`,
    },
    previousWorkingFiles: {
      'main.py': `def count_urgent(tasks: list[dict]) -> int:
    urgent = 0
    for task in tasks:
        if task.get("archived"):
            continue
        if task.get("priority") == "high":
            urgent += 1
    return urgent`,
      'test_main.py': `from main import count_urgent

def test_handles_missing_priority():
    assert count_urgent([{"title": "Docs"}]) == 0

def test_counts_active_high():
    assert count_urgent([{"priority": "high"}]) == 1`,
    },
  },
  {
    slug: 'module-3-fastapi-routes',
    moduleNumber: 3,
    moduleLabel: 'Module 3: FastAPI Routes',
    projectTitle: 'Task Tracker API',
    endpointSummary: 'POST /tasks',
    description:
      'Build a POST /tasks route that validates titles with Pydantic and returns 201 Created.',
    defaultFile: 'main.py',
    files: {
      'main.py': `from fastapi import FastAPI, status
from schemas import TaskCreate, TaskOut

app = FastAPI(title="Task Tracker")
tasks_db: list[TaskOut] = []

@app.post(
    "/tasks",
    status_code=status.HTTP_201_CREATED,
)
def create_task(payload: TaskCreate):
    new_task = TaskOut(id=len(tasks_db) + 1, title=payload.title)
    tasks_db.append(new_task)
    return new_task`,
      'schemas.py': `from pydantic import BaseModel, Field

class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    priority: str = "normal"

class TaskOut(BaseModel):
    id: int
    title: str
    done: bool = False`,
      'test_main.py': `from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_create_task_201():
    res = client.post("/tasks", json={"title": "Write tests"})
    assert res.status_code == 201
    assert res.json()["title"] == "Write tests"

def test_empty_title_422():
    res = client.post("/tasks", json={"title": ""})
    assert res.status_code == 422

def test_list_tasks():
    assert isinstance(client.get("/tasks").status_code, int)`,
    },
    previousWorkingFiles: {
      'main.py': `from fastapi import FastAPI, status
from schemas import TaskCreate, TaskOut

app = FastAPI(title="Task Tracker")
tasks_db: list[TaskOut] = []

@app.post(
    "/tasks",
    status_code=status.HTTP_201_CREATED,
)
def create_task(payload: TaskCreate) -> TaskOut:
    new_task = TaskOut(id=len(tasks_db) + 1, title=payload.title)
    tasks_db.append(new_task)
    return new_task`,
      'schemas.py': `from pydantic import BaseModel, Field

class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    priority: str = "normal"

class TaskOut(BaseModel):
    id: int
    title: str
    done: bool = False`,
      'test_main.py': `from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_create_task_201():
    res = client.post("/tasks", json={"title": "Write tests"})
    assert res.status_code == 201
    assert res.json()["title"] == "Write tests"

def test_empty_title_422():
    res = client.post("/tasks", json={"title": ""})
    assert res.status_code == 422

def test_list_tasks():
    assert isinstance(client.get("/tasks").status_code, int)`,
    },
  },
  {
    slug: 'module-4-rest-crud',
    moduleNumber: 4,
    moduleLabel: 'Module 4: REST & Errors',
    projectTitle: 'Task Lookup & 404 Handling',
    endpointSummary: 'GET /tasks/{task_id}',
    description:
      'Add typed path lookup routes that raise HTTPException(status_code=404) when a task ID is missing.',
    defaultFile: 'main.py',
    files: {
      'main.py': `from fastapi import FastAPI, HTTPException
from schemas import TaskOut

app = FastAPI(title="Task Lookup")
tasks_db: list[TaskOut] = [TaskOut(id=1, title="Ship API")]

@app.get("/tasks/{task_id}")
def get_task(task_id: int) -> TaskOut:
    for task in tasks_db:
        if task.id == task_id:
            return task
    raise HTTPException(status_code=404, detail="Task not found")`,
      'schemas.py': `from pydantic import BaseModel

class TaskOut(BaseModel):
    id: int
    title: str
    done: bool = False`,
      'test_main.py': `from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_get_existing_task():
    assert client.get("/tasks/1").status_code == 200

def test_missing_task_404():
    assert client.get("/tasks/999").status_code == 404`,
    },
    previousWorkingFiles: {
      'main.py': `from fastapi import FastAPI, HTTPException
from schemas import TaskOut

app = FastAPI(title="Task Lookup")
tasks_db: list[TaskOut] = [TaskOut(id=1, title="Ship API")]

@app.get("/tasks/{task_id}")
def get_task(task_id: int) -> TaskOut:
    for task in tasks_db:
        if task.id == task_id:
            return task
    raise HTTPException(status_code=404, detail="Task not found")`,
      'schemas.py': `from pydantic import BaseModel

class TaskOut(BaseModel):
    id: int
    title: str
    done: bool = False`,
      'test_main.py': `from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_get_existing_task():
    assert client.get("/tasks/1").status_code == 200

def test_missing_task_404():
    assert client.get("/tasks/999").status_code == 404`,
    },
  },
];

export const INITIAL_PROJECT_FILES = CURRICULUM_MODULES[2].files;
export const PREVIOUS_WORKING_FILES = CURRICULUM_MODULES[2].previousWorkingFiles;

export const INITIAL_SNAPSHOTS: CodeSnapshot[] = [
  {
    id: 'snap-14',
    version: 'v14',
    label: 'Daily session auto-save (ruff ANN201 tip)',
    triggerType: 'daily_auto',
    timestamp: '14m ago',
    testsPassed: 6,
    files: INITIAL_PROJECT_FILES,
  },
  {
    id: 'snap-13',
    version: 'v13',
    label: 'All pytest checks passed (-> TaskOut)',
    triggerType: 'test_pass',
    timestamp: '38m ago',
    testsPassed: 6,
    files: PREVIOUS_WORKING_FILES,
  },
  {
    id: 'snap-12',
    version: 'v12',
    label: 'Defined TaskCreate & TaskOut Pydantic models',
    triggerType: 'test_pass',
    timestamp: '2h ago',
    testsPassed: 4,
    files: {
      'main.py': `from fastapi import FastAPI, status
from schemas import TaskCreate, TaskOut

app = FastAPI(title="Task Tracker")
tasks_db: list[TaskOut] = []`,
      'schemas.py': INITIAL_PROJECT_FILES['schemas.py'],
      'test_main.py': INITIAL_PROJECT_FILES['test_main.py'],
    },
  },
];

export const INITIAL_MENTOR_MESSAGES: MentorMessage[] = [
  {
    id: 'm-1',
    role: 'model',
    text: "Your tests are all green! Looking at ruff's tip on line 11, what return annotation tells FastAPI and teammates what shape create_task returns?",
  },
  {
    id: 'm-2',
    role: 'user',
    text: 'Should it be -> TaskOut?',
  },
  {
    id: 'm-3',
    role: 'model',
    text: 'Spot on. Add -> TaskOut after the parentheses on line 11 and hit Run to clear the ruff tip.',
  },
];

export const PARSONS_DRILLS: ParsonsDrill[] = [
  {
    id: 'parsons-1',
    number: 1,
    title: 'Sum Active Budgets',
    prompt:
      'Order and indent the lines so sum_budgets(projects) totals budgets for active projects only.',
    hint: 'Initialize total = 0 inside the function before looping over projects.',
    xpReward: 25,
    lines: [
      { id: 'p1-1', code: 'def sum_budgets(projects):', correctOrder: 0, correctIndent: 0, initialIndent: 0 },
      { id: 'p1-2', code: 'for item in projects:', correctOrder: 2, correctIndent: 1, initialIndent: 1 },
      { id: 'p1-3', code: 'total = 0', correctOrder: 1, correctIndent: 1, initialIndent: 1 },
      { id: 'p1-4', code: 'if item.get("active"):', correctOrder: 3, correctIndent: 2, initialIndent: 1 },
      { id: 'p1-5', code: 'total += item["budget"]', correctOrder: 4, correctIndent: 3, initialIndent: 2 },
      { id: 'p1-6', code: 'return total', correctOrder: 5, correctIndent: 1, initialIndent: 1 },
    ],
  },
  {
    id: 'parsons-2',
    number: 2,
    title: 'Filter Completed Tasks',
    prompt:
      'Arrange the lines in order and indent each block so filter_done(tasks) returns only completed items.',
    hint: 'Remember to append matching tasks inside the if block before returning done at the end of the function.',
    xpReward: 25,
    lines: [
      { id: 'p2-1', code: 'def filter_done(tasks):', correctOrder: 0, correctIndent: 0, initialIndent: 0 },
      { id: 'p2-2', code: 'done = []', correctOrder: 1, correctIndent: 1, initialIndent: 1 },
      { id: 'p2-3', code: 'for task in tasks:', correctOrder: 2, correctIndent: 1, initialIndent: 1 },
      { id: 'p2-4', code: 'if task["done"]:', correctOrder: 3, correctIndent: 2, initialIndent: 1 },
      { id: 'p2-5', code: 'return done', correctOrder: 5, correctIndent: 1, initialIndent: 1 },
      { id: 'p2-6', code: 'done.append(task)', correctOrder: 4, correctIndent: 3, initialIndent: 2 },
    ],
  },
  {
    id: 'parsons-3',
    number: 3,
    title: 'Normalize Task Titles',
    prompt:
      'Build clean_titles(raw) to strip whitespace and skip empty strings.',
    hint: 'Strip each title first, then check if cleaned is non-empty before appending.',
    xpReward: 25,
    lines: [
      { id: 'p3-1', code: 'def clean_titles(raw):', correctOrder: 0, correctIndent: 0, initialIndent: 0 },
      { id: 'p3-2', code: 'result = []', correctOrder: 1, correctIndent: 1, initialIndent: 1 },
      { id: 'p3-3', code: 'for title in raw:', correctOrder: 2, correctIndent: 1, initialIndent: 1 },
      { id: 'p3-4', code: 'cleaned = title.strip()', correctOrder: 3, correctIndent: 2, initialIndent: 2 },
      { id: 'p3-5', code: 'result.append(cleaned)', correctOrder: 5, correctIndent: 3, initialIndent: 2 },
      { id: 'p3-6', code: 'if cleaned:', correctOrder: 4, correctIndent: 2, initialIndent: 1 },
      { id: 'p3-7', code: 'return result', correctOrder: 6, correctIndent: 1, initialIndent: 1 },
    ],
  },
  {
    id: 'parsons-4',
    number: 4,
    title: 'Find Task by ID',
    prompt:
      'Arrange find_task(tasks, target_id) to return the matching dictionary or None.',
    hint: 'Only return None after the for loop finishes without finding a match.',
    xpReward: 25,
    lines: [
      { id: 'p4-1', code: 'def find_task(tasks, target_id):', correctOrder: 0, correctIndent: 0, initialIndent: 0 },
      { id: 'p4-2', code: 'for task in tasks:', correctOrder: 1, correctIndent: 1, initialIndent: 1 },
      { id: 'p4-3', code: 'return task', correctOrder: 3, correctIndent: 3, initialIndent: 2 },
      { id: 'p4-4', code: 'if task["id"] == target_id:', correctOrder: 2, correctIndent: 2, initialIndent: 1 },
      { id: 'p4-5', code: 'return None', correctOrder: 4, correctIndent: 1, initialIndent: 2 },
    ],
  },
];

export const TRACEBACK_CASES: TracebackCase[] = [
  {
    id: 'tb-1',
    number: 1,
    errorBadge: "KeyError: 'priority'",
    title: 'Tap the buggy line, then pick the fix',
    description:
      "Some incoming tasks omit 'priority'. Find the line that crashes and choose the safest lookup.",
    correctLine: 6,
    hint: 'Look at how Line 4 safely checks "archived" with .get() instead of square brackets.',
    xpReward: 30,
    lines: [
      'def count_urgent(tasks):',
      '    urgent = 0',
      '    for task in tasks:',
      '        if task.get("archived"):',
      '            continue',
      '        if task["priority"] == "high":',
      '            urgent += 1',
      '    return urgent',
      ' ',
      'sample = [{"title": "Write tests"}]',
    ],
    fixOptions: [
      { id: 'a', code: 'if task.get("priority") == "high":', isCorrect: true },
      { id: 'b', code: 'if task["priority"] != None:', isCorrect: false },
      { id: 'c', code: 'if "priority" == task:', isCorrect: false },
    ],
  },
  {
    id: 'tb-2',
    number: 2,
    errorBadge: "TypeError: unsupported operand type(s) for +: 'int' and 'str'",
    title: 'Isolate the type mismatch',
    description:
      'Query parameters arrive as strings when unparsed. Tap the line performing string + int addition.',
    correctLine: 5,
    hint: 'Line 5 adds numeric 1 directly to raw_limit without converting raw_limit to int first.',
    xpReward: 30,
    lines: [
      'def compute_next_page(params):',
      '    raw_limit = params.get("limit", "10")',
      '    if not raw_limit:',
      '        return 10',
      '    next_offset = raw_limit + 1',
      '    return next_offset',
      ' ',
      'query = {"limit": "25"}',
      'compute_next_page(query)',
      '# Expected: 26',
    ],
    fixOptions: [
      { id: 'a', code: 'next_offset = int(raw_limit) + 1', isCorrect: true },
      { id: 'b', code: 'next_offset = str(raw_limit) + 1', isCorrect: false },
      { id: 'c', code: 'next_offset = raw_limit + "1"', isCorrect: false },
    ],
  },
  {
    id: 'tb-3',
    number: 3,
    errorBadge: "AttributeError: 'NoneType' object has no attribute 'strip'",
    title: 'Guard against optional None values',
    description:
      'Optional notes can be None in JSON payloads. Tap the line that calls .strip() unsafely.',
    correctLine: 4,
    hint: 'Defaulting .get("note", "") still returns None if the key exists with value None.',
    xpReward: 30,
    lines: [
      'def format_note(payload):',
      '    title = payload.get("title", "Untitled")',
      '    raw_note = payload.get("note")',
      '    cleaned = raw_note.strip()',
      '    if not cleaned:',
      '        return title',
      '    return f"{title}: {cleaned}"',
      ' ',
      'item = {"title": "Deploy", "note": None}',
      'format_note(item)',
    ],
    fixOptions: [
      { id: 'a', code: 'cleaned = (raw_note or "").strip()', isCorrect: true },
      { id: 'b', code: 'cleaned = raw_note.strip(None)', isCorrect: false },
      { id: 'c', code: 'cleaned = str.strip(raw_note)', isCorrect: false },
    ],
  },
];

export const FLASHCARDS_DECK: FlashcardItem[] = [
  {
    id: 'fc-1',
    topic: 'HTTP Status Codes',
    title: '422 Unprocessable Entity',
    prompt: 'When does FastAPI automatically return a 422 status code?',
    answer:
      'When incoming request data fails Pydantic validation (such as a missing required field or wrong type).',
    code: 'class TaskCreate(BaseModel): title: str',
  },
  {
    id: 'fc-2',
    topic: 'FastAPI Patterns',
    title: 'status_code=201',
    prompt: 'Which HTTP status code should a POST route return when it creates a new resource?',
    answer: '201 Created signals that the request succeeded and a new resource was stored.',
    code: '@app.post("/tasks", status_code=201)',
  },
  {
    id: 'fc-3',
    topic: 'Python Syntax',
    title: 'dict.get(key, default)',
    prompt: 'Why prefer dict.get("priority") over dict["priority"] for optional keys?',
    answer: '.get() returns None (or your default) instead of raising a KeyError when the key is absent.',
    code: 'level = task.get("priority", "normal")',
  },
  {
    id: 'fc-4',
    topic: 'Pydantic v2',
    title: 'Field(min_length=1)',
    prompt: 'How do you reject empty strings in a Pydantic request schema?',
    answer: 'Attach Field(min_length=1) to the string attribute so Pydantic raises a validation error.',
    code: 'title: str = Field(min_length=1)',
  },
  {
    id: 'fc-5',
    topic: 'Type Annotations',
    title: '-> TaskOut',
    prompt: 'Why add a return type annotation to a FastAPI endpoint function?',
    answer: 'It documents the response contract, generates OpenAPI schemas, and satisfies ruff ANN201.',
    code: 'def create_task(payload: TaskCreate) -> TaskOut:',
  },
  {
    id: 'fc-6',
    topic: 'HTTP Status Codes',
    title: '204 No Content',
    prompt: 'When is 204 No Content ideal in a REST API?',
    answer: 'For successful DELETE or state-update endpoints that do not return a response body.',
    code: '@app.delete("/tasks/{task_id}", status_code=204)',
  },
  {
    id: 'fc-7',
    topic: 'FastAPI Testing',
    title: 'TestClient(app)',
    prompt: 'How does FastAPI let you test endpoints with pytest without launching uvicorn?',
    answer: 'Wrap the FastAPI instance in TestClient(app) to dispatch synchronous test requests in-memory.',
    code: 'client = TestClient(app)\nres = client.get("/tasks")',
  },
  {
    id: 'fc-8',
    topic: 'Python Lists',
    title: 'List Comprehension',
    prompt: 'How can you filter completed tasks in a single Pythonic expression?',
    answer: 'Use a list comprehension with an inline if condition.',
    code: 'done = [t for t in tasks if t["done"]]',
  },
  {
    id: 'fc-9',
    topic: 'Dependency Injection',
    title: 'Depends(get_db)',
    prompt: 'What does FastAPI Depends() provide inside a path operation?',
    answer: 'Reusable request-scoped dependencies like database sessions or current-user checks.',
    code: 'def list_tasks(db = Depends(get_db)):',
  },
  {
    id: 'fc-10',
    topic: 'HTTP Status Codes',
    title: '404 Not Found',
    prompt: 'How do you return a structured 404 error when a task ID does not exist?',
    answer: 'Raise HTTPException(status_code=404, detail="Task not found") inside the route.',
    code: 'raise HTTPException(status_code=404, detail="Not found")',
  },
  {
    id: 'fc-11',
    topic: 'Python Strings',
    title: 'f-strings',
    prompt: 'Why are f-strings preferred over % formatting or .format() in Python 3.12?',
    answer: 'They are faster at runtime and keep interpolated variables inline and readable.',
    code: 'msg = f"Created task #{new_task.id}"',
  },
  {
    id: 'fc-12',
    topic: 'Code Quality',
    title: 'ruff check',
    prompt: 'What role does ruff play in your PyPulse workflow?',
    answer: 'Ruff catches PEP 8 style issues, unused imports, and missing type annotations in milliseconds.',
    code: '$ ruff check main.py',
  },
];

export const SQUAD_MEMBERS: SquadMember[] = [
  { id: 'pn', initials: 'PN', name: 'Priya Nair', online: true },
  { id: 'db', initials: 'DB', name: 'Devon Brooks', online: true },
  { id: 'lm', initials: 'LM', name: 'Lucas Meyer', online: true },
  { id: 'sc', initials: 'SC', name: 'Samira Chen', online: false },
];

export const INITIAL_SQUAD_POSTS: SquadPost[] = [
  {
    id: 'post-1',
    initials: 'PN',
    author: 'Priya Nair',
    timeAgo: '4m ago',
    online: true,
    messageType: 'milestone_event',
    badge: 'pytest 6/6',
    body: 'Finally got my FastAPI dependency injection tests green after fixing a 422 schema mismatch!',
    thumbsUp: 4,
    celebrate: 3,
  },
  {
    id: 'post-2',
    initials: 'DB',
    author: 'Devon Brooks',
    timeAgo: '1h ago',
    online: true,
    messageType: 'chat',
    body: 'Cleared 12 Concept Flashcards on HTTP status codes before work. 201 vs 200 finally stuck!',
    thumbsUp: 5,
    celebrate: 0,
  },
  {
    id: 'post-3',
    initials: 'LM',
    author: 'Lucas Meyer',
    timeAgo: '3h ago',
    online: false,
    messageType: 'chat',
    body: "Solved today's Traceback Detective in one try—using .get() saved me from a KeyError.",
    thumbsUp: 0,
    celebrate: 2,
  },
];

export const DIAGNOSTIC_CHALLENGES: DiagnosticChallenge[] = [
  {
    id: 1,
    label: '1. Variables',
    title: 'Assign a default priority',
    description:
      'Set the variable so default_priority stores the text "normal". Passing all 3 challenges unlocks intermediate modules.',
    codeBeforeBlank: ['task_name = "Write API tests"'],
    blankLinePrefix: 'default_priority = ',
    blankLineSuffix: '',
    options: ['"normal"', 'normal()', '[normal]'],
    correctOption: '"normal"',
  },
  {
    id: 2,
    label: '2. Loops',
    title: 'Sum the order totals',
    description:
      'Complete the loop so total equals 25. Passing all 3 challenges unlocks intermediate modules.',
    codeBeforeBlank: ['total = 0', 'for price in [12, 8, 5]:'],
    blankLinePrefix: '    total += ',
    blankLineSuffix: '',
    options: ['price', 'total', 'len(price)'],
    correctOption: 'price',
  },
  {
    id: 3,
    label: '3. Functions',
    title: 'Return the status message',
    description:
      'Complete the function so it hands back the formatted label to the caller.',
    codeBeforeBlank: ['def format_status(code):'],
    blankLinePrefix: '    ',
    blankLineSuffix: ' f"HTTP {code}"',
    options: ['return', 'break', 'pass'],
    correctOption: 'return',
  },
];
