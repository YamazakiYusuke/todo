class TodoApp {
    constructor() {
        this.todos = [];
        this.currentFilter = 'all';
        this.nextId = 1;
        
        this.loadFromLocalStorage();
        this.initElements();
        this.bindEvents();
        this.renderTodos();
    }
    
    initElements() {
        this.todoInput = document.getElementById('todoInput');
        this.addBtn = document.getElementById('addBtn');
        this.todoList = document.getElementById('todoList');
        this.allFilter = document.getElementById('allFilter');
        this.activeFilter = document.getElementById('activeFilter');
        this.completedFilter = document.getElementById('completedFilter');
        this.clearCompleted = document.getElementById('clearCompleted');
    }
    
    bindEvents() {
        this.addBtn.addEventListener('click', () => this.addTodo());
        this.todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTodo();
            }
        });
        
        this.allFilter.addEventListener('click', () => this.setFilter('all'));
        this.activeFilter.addEventListener('click', () => this.setFilter('active'));
        this.completedFilter.addEventListener('click', () => this.setFilter('completed'));
        
        this.clearCompleted.addEventListener('click', () => this.clearCompletedTodos());
    }
    
    addTodo() {
        const text = this.todoInput.value.trim();
        if (text === '') return;
        
        const todo = {
            id: this.nextId++,
            text: text,
            completed: false,
            createdAt: new Date()
        };
        
        this.todos.push(todo);
        this.todoInput.value = '';
        this.saveToLocalStorage();
        this.renderTodos();
    }
    
    deleteTodo(id) {
        this.todos = this.todos.filter(todo => todo.id !== id);
        this.saveToLocalStorage();
        this.renderTodos();
    }
    
    toggleTodo(id) {
        const todo = this.todos.find(todo => todo.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveToLocalStorage();
            this.renderTodos();
        }
    }
    
    setFilter(filter) {
        this.currentFilter = filter;
        
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        switch (filter) {
            case 'all':
                this.allFilter.classList.add('active');
                break;
            case 'active':
                this.activeFilter.classList.add('active');
                break;
            case 'completed':
                this.completedFilter.classList.add('active');
                break;
        }
        
        this.renderTodos();
    }
    
    getFilteredTodos() {
        switch (this.currentFilter) {
            case 'active':
                return this.todos.filter(todo => !todo.completed);
            case 'completed':
                return this.todos.filter(todo => todo.completed);
            default:
                return this.todos;
        }
    }
    
    clearCompletedTodos() {
        this.todos = this.todos.filter(todo => !todo.completed);
        this.saveToLocalStorage();
        this.renderTodos();
    }
    
    renderTodos() {
        const filteredTodos = this.getFilteredTodos();
        this.todoList.innerHTML = '';
        
        if (filteredTodos.length === 0) {
            const emptyMessage = document.createElement('li');
            emptyMessage.className = 'empty-message';
            emptyMessage.style.textAlign = 'center';
            emptyMessage.style.color = '#6c757d';
            emptyMessage.style.padding = '30px';
            emptyMessage.style.fontSize = '16px';
            
            let message;
            switch (this.currentFilter) {
                case 'active':
                    message = 'おめでとうございます！すべてのタスクが完了しました 🎉';
                    break;
                case 'completed':
                    message = '完了済みのタスクはありません';
                    break;
                default:
                    message = 'タスクがありません。新しいタスクを追加してください';
            }
            
            emptyMessage.textContent = message;
            this.todoList.appendChild(emptyMessage);
            return;
        }
        
        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            
            li.innerHTML = `
                <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
                <span class="todo-text">${this.escapeHtml(todo.text)}</span>
                <button class="delete-btn">削除</button>
            `;
            
            const checkbox = li.querySelector('.todo-checkbox');
            const deleteBtn = li.querySelector('.delete-btn');
            
            checkbox.addEventListener('change', () => this.toggleTodo(todo.id));
            deleteBtn.addEventListener('click', () => this.deleteTodo(todo.id));
            
            this.todoList.appendChild(li);
        });
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    saveToLocalStorage() {
        try {
            const data = {
                todos: this.todos,
                nextId: this.nextId
            };
            localStorage.setItem('todoApp', JSON.stringify(data));
        } catch (error) {
            console.error('データの保存に失敗しました:', error);
        }
    }
    
    loadFromLocalStorage() {
        try {
            const data = localStorage.getItem('todoApp');
            if (data) {
                const parsed = JSON.parse(data);
                this.todos = parsed.todos || [];
                this.nextId = parsed.nextId || 1;
                
                this.todos.forEach(todo => {
                    if (todo.createdAt && typeof todo.createdAt === 'string') {
                        todo.createdAt = new Date(todo.createdAt);
                    }
                });
            }
        } catch (error) {
            console.error('データの読み込みに失敗しました:', error);
            this.todos = [];
            this.nextId = 1;
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});