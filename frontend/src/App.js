import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    fetch('/api/todos')
      .then(res => res.json())
      .then(data => setTodos(data));
  }, []);

  const addTodo = () => {
    if (!title) return;
    fetch('/api/todos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description })
    })
      .then(res => res.json())
      .then(newTodo => {
        setTodos([...todos, newTodo]);
        setTitle('');
        setDescription('');
      });
  };

  const deleteTodo = (id) => {
    fetch(`/api/todos/${id}`, {
      method: 'DELETE'
    })
      .then(res => res.json())
      .then(() => {
        setTodos(todos.filter(todo => todo.id !== id));
      });
  };

  const toggleComplete = (todo) => {
    fetch(`/api/todos/${todo.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: todo.title,
        description: todo.description,
        completed: !todo.completed
      })
    })
      .then(res => res.json())
      .then(() => {
        setTodos(todos.map(t =>
          t.id === todo.id
            ? { ...t, completed: !t.completed }
            : t
        ));
      });
  };

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
      <h1>My Todo App</h1>

      <div style={{ marginBottom: '20px', display: 'flex', gap: '8px' }}>
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ padding: '8px', flex: 1 }}
        />
        <input
          type="text"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          style={{ padding: '8px', flex: 1 }}
        />
        <button
          onClick={addTodo}
          style={{ padding: '8px 16px', background: '#4CAF50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          Add
        </button>
      </div>

      <ul style={{ listStyle: 'none', padding: 0 }}>
        {todos.map(todo => (
          <li key={todo.id} style={{
            marginBottom: '10px',
            padding: '10px',
            border: '1px solid #ccc',
            borderRadius: '6px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            backgroundColor: todo.completed ? '#f0f0f0' : 'white'
          }}>
            <input
              type="checkbox"
              checked={todo.completed === 1 || todo.completed === true}
              onChange={() => toggleComplete(todo)}
            />
            <div style={{ flex: 1 }}>
              <strong style={{
                textDecoration: todo.completed ? 'line-through' : 'none',
                color: todo.completed ? '#999' : 'black'
              }}>
                {todo.title}
              </strong>
              <p style={{
                margin: '4px 0 0',
                fontSize: '13px',
                color: '#666',
                textDecoration: todo.completed ? 'line-through' : 'none'
              }}>
                {todo.description}
              </p>
            </div>
            <button
              onClick={() => deleteTodo(todo.id)}
              style={{
                padding: '4px 10px',
                background: '#ff4444',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;