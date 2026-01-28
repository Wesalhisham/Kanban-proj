import Swal from 'sweetalert2';

const addBtn=document.getElementById('add-task-btn') as HTMLButtonElement
const modal=document.getElementById('modal-overlay') as HTMLElement
const closeBtn=document.getElementById('close-modal-btn') as HTMLButtonElement
const cancelBtn=document.getElementById('cancel-btn') as HTMLButtonElement
const form=document.getElementById('task-form') as HTMLFormElement
const titleInput=document.getElementById('task-title') as HTMLInputElement
const titleError=document.getElementById('title-error') as HTMLElement
const desInput=document.getElementById('task-description') as HTMLInputElement
const priortyInput=document.getElementById('task-priority') as HTMLSelectElement
const dateInput=document.getElementById('task-due-date') as HTMLInputElement
const submitBtn=document.getElementById('submit-btn-text') as HTMLButtonElement
const nameRegx=/^([a-zA-Z1-9 ]){1,50}$/;

const taskslist=localStorage.getItem('taskslist')
let countId:number=Number(localStorage.getItem('lastId')) || 1;
let updateTask:{
    col:column,
    index:number
} | null =null ;
const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 4000,
});


addBtn.onclick= showModal;
cancelBtn.onclick=closeModal;
closeBtn.onclick=closeModal;
form.addEventListener('submit',(e:Event)=>{
    e.preventDefault() //remove the reload of form
    if(!validationName()) return;
    addTask();
})



function closeModal():void{
     modal.classList.add('hidden');
     form.reset()
}
function showModal():void{
     modal.classList.remove('hidden');
}
function save():void{
    localStorage.setItem('taskslist',JSON.stringify(tasks))
}
function saveId():void{
    localStorage.setItem('lastId', countId.toString());
}

//TS

type column= 'todo'|'inProgress'| 'completed'
interface Task{
    id:number;
    _id:number;
    title:string;
    date:string;
    des:string;
    priorty:string;
    createdAt:string
}
interface Tasks{
    todo:Task[];
    inProgress:Task[];
    completed:Task[];
}

let tasks:Tasks={
    todo:[],
    inProgress:[],
    completed:[]
}
if(taskslist){
    tasks=JSON.parse(taskslist)
}
function addTask():void{
  
   
    if(submitBtn.innerHTML=='Add Task'){
         const task:Task={
        id:Date.now(),
        _id:countId,
        title:titleInput.value,
        date:dateInput.value,
        des:desInput.value,
        priorty:priortyInput.value,
        createdAt: new Date().toISOString()
    }
         tasks.todo.push(task) 
          countId++;
        saveId();
        Toast.fire({
  icon: 'success',
  title: 'Task Added successfully!',
  background: '#16a34a',
  color: '#fff'
});
    }else{
        if(updateTask){
            const task=tasks[updateTask.col][updateTask.index];
            if(!task)return
            task.title=titleInput.value;
            task.priorty=priortyInput.value;
            task.date=dateInput.value;
            task.des=desInput.value;
            updateTask=null;
            submitBtn.innerHTML='Add Task'
            Toast.fire({
  icon: 'success',
  title: 'Task updated successfully!',
  background: '#16a34a',
  color: '#fff'
});
        }
    }
  
   save();
   closeModal();
   render()
  
}

function timeAgo(isoString:string):string {
    const now = new Date();
    const past = new Date(isoString);
    const diffSeconds = Math.floor((now.getTime() - past.getTime()) / 1000);
    if (diffSeconds < 60) return `Just now`;

    const diffMinutes = Math.floor(diffSeconds / 60);
    if (diffMinutes < 60) return `${diffMinutes}m ago`;

    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}h ago`;

    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
}

function moveTask(from:column , to:column , id:number):void{
    const task=tasks[from].find(t => t.id ===id);
   
    if(!task) return;
    tasks[to].push(task);
    tasks[from]=tasks[from].filter(t => t.id !==id);
    reIndexTasks()
    save();
    render();
}
function render():void{
    ['todo','inProgress','completed'].forEach(col =>{
        const count=document.querySelector(`[data-status='${col}'] p`) as HTMLElement
        count.textContent=`${tasks[col as column].length} Tasks`;
        const container=document.getElementById(`tasks-${col}`) as HTMLElement
        container.innerHTML=``;

       tasks[col as column].forEach(task => {
         container.innerHTML+=`<div
                class="group bg-white rounded-xl p-4 shadow-sm border border-slate-100 hover:shadow-md hover:border-slate-200 transition-all duration-200 ring-2 ring-red-100 border-red-200"
                data-task-id="${task.id}"
              >
                <!-- Top Bar -->
                <div class="flex items-center justify-between mb-3">
                  <div class="flex items-center gap-2">
                    <span class="w-2 h-2 rounded-full ${col=='todo'? 'bg-slate-300':col=='inProgress' ?'bg-amber-400' : 'bg-emerald-500' }"></span>
                    <span
                      class="text-[10px] font-medium text-slate-400 uppercase tracking-wider"
                      >   #00${task._id}     </span
                    >
                  </div>
                  <div
                    class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <button
                      class="edit-btn text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
                      data-task-id="${task.id}"
                      title="Edit task"
                     onclick="showUpdateTask('${col}',${task.id})"
                    >
                      <i
                        class="fa-solid fa-pen text-xs pointer-events-none"
                      ></i>
                    </button>
                    <button
                      class="delete-btn text-slate-400 hover:text-red-500 hover:bg-red-50 w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
                      data-task-id="${task.id}"
                      title="Delete task"
                      onclick="deleteTask('${col}',${task.id})"
                    >
                      <i
                        class="fa-solid fa-trash-can text-xs pointer-events-none"
                      ></i>
                    </button>
                  </div>
                </div>

                <!-- Title -->
                ${col=='completed' ? `<h3 class="font-semibold mb-2 leading-snug line-through text-slate-500">
         ${task.title}
        </h3>` :`<h3 class="font-semibold text-slate-800 mb-2 leading-snug">
                  ${task.title}
                </h3>
` }
                
                <!-- Description -->

                <p
                  class="text-slate-500 text-sm mb-4 leading-relaxed line-clamp-2"
                >
                  ${task.des}
                </p>

                <!-- Tags Row -->
                <div class="flex flex-wrap items-center gap-2 mb-4">
                  <!-- Priority Badge -->
                  ${task.priorty =='low'? `<span
                    class="bg-blue-50 text-blue-600 text-[10px] font-semibold px-2 py-1 rounded-full flex items-center gap-1.5 uppercase tracking-wide"
                  >
                    <span class="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                   ${task.priorty}
                  </span>` : ''}
                  ${task.priorty =="medium"?`<span class="bg-amber-50 text-amber-600 text-[10px] font-semibold px-2 py-1 rounded-full flex items-center gap-1.5 uppercase tracking-wide">
            <span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
            ${task.priorty}
          </span>
                    `:''}
                  ${task.priorty =="high"?`<span class="bg-red-50 text-red-600 text-[10px] font-semibold px-2 py-1 rounded-full flex items-center gap-1.5 uppercase tracking-wide">
            <span class="w-1.5 h-1.5 rounded-full bg-red-500"></span>
             ${task.priorty} Priority
          </span>
                    `:''}

                  ${col =='completed' ? `
                    <span class="bg-emerald-100 text-emerald-600 text-[10px] font-semibold px-2 py-1 rounded-full uppercase tracking-wide flex items-center gap-1">
              <i class="fa-solid fa-check"></i>
              Done
            </span>`:''}
                 
                </div>

                <!-- Meta Info -->
                <div
                  class="flex items-center gap-3 text-xs text-slate-400 pb-3 mb-3 border-b border-slate-100"
                >
                  <div class="flex items-center gap-1.5 text-red-500">
                    <i class="fa-regular fa-calendar"></i>
                    <span>${task.date}</span>
                  </div>

                  <div
                    class="flex items-center gap-1.5"
                    title="Created 1/21/2026, 8:16:46 AM"
                  >
                    <i class="fa-regular fa-clock"></i>
                    <span>${timeAgo(task.createdAt)}</span>
                  </div>
                </div>

                <!-- Action Buttons -->
                <div class="flex flex-wrap gap-2">
                  ${col !=='todo' ? `<button 
                    class="status-btn text-[11px] px-3 py-2 rounded-lg font-semibold transition-all duration-200 flex items-center gap-1.5 hover:scale-105 active:scale-95 bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-700" 
                    data-task-id="${task.id}" data-status="todo" onclick="moveTask('${col}' , 'todo',${task.id})">
          <i class="fa-solid fa-arrow-rotate-left pointer-events-none"></i> <span class="pointer-events-none">To Do</span>
        </button> `:''}
                  ${col !== 'inProgress' ? `<button
                     class="status-btn text-[11px] px-3 py-2 rounded-lg font-semibold transition-all duration-200 flex items-center gap-1.5 hover:scale-105 active:scale-95 bg-amber-100 text-amber-700 hover:bg-amber-200" 
                     data-task-id="${task.id}" data-status="inProgress" onclick="moveTask('${col}' , 'inProgress',${task.id})">
          <i class="fa-solid fa-play pointer-events-none"></i> <span class="pointer-events-none">Start</span>
        </button>`:''}
                    ${col !=='completed' ? `<button class="status-btn text-[11px] px-3 py-2 rounded-lg font-semibold transition-all duration-200 flex items-center gap-1.5 hover:scale-105 active:scale-95 bg-emerald-100 text-emerald-700 hover:bg-emerald-200" 
                        data-task-id="${task.id}" data-status="completed" onclick="moveTask('${col}' , 'completed',${task.id})">
          <i class="fa-solid fa-check pointer-events-none"></i> <span class="pointer-events-none">Complete</span>
        </button>` : ''}
                </div>
              </div>

        `
    })
    })
}
function validationName():boolean {
    if (nameRegx.test(titleInput.value)) {
        titleError.classList.add('hidden');
        return true;
    } else {
        titleError.classList.remove("hidden");
        return false;
    }}

function deleteTask(col:column , id:number):void{
    console.log(id)
    const taskIndex=tasks[col].findIndex(i=>i.id===id);
    console.log(taskIndex)
   
    if(taskIndex===-1)return;
    tasks[col].splice(taskIndex,1);
    reIndexTasks()
    countId--;
    save();
    saveId();
    render();

} 
function reIndexTasks(): void {
    let counter = 1;

    (['todo', 'inProgress', 'completed'] as column[]).forEach(col => {
        tasks[col].forEach(task => {
            task._id = counter++;
        });
    });
}

function showUpdateTask(col:column , id:number){
    showModal();
    const index=tasks[col].findIndex(i=>i.id===id);
    if(index===-1) return
    const task=tasks[col][index]
    if(!task)return
     titleInput.value=task.title;
     dateInput.value=task.date;
     desInput.value=task.des;
     priortyInput.value=task.priorty
     submitBtn.innerHTML='Save Changes';
    updateTask={ col , index};
}

render()
setInterval(() => {
    render();
}, 60000); 

