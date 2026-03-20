import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { Todo } from './entities/todo.entity';
import { UsersService } from '../users/users.service';

@Injectable()
export class TodosService {
  constructor(
    @InjectRepository(Todo)
    private todoRepository: Repository<Todo>,
    private usersService: UsersService,
  ) {}

  async create(createTodoDto: CreateTodoDto) {
    const user = await this.usersService.findOne(createTodoDto.userId);
    const newTodo = this.todoRepository.create({
      title: createTodoDto.title,
      isCompleted: createTodoDto.isCompleted,
      dueDate: createTodoDto.dueDate,
      dueTime: createTodoDto.dueTime,
      user: user,
    });
    return this.todoRepository.save(newTodo);
  }

  findAll(userId: number) {
    return this.todoRepository.find({
      where: { user: { id: userId } },
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number, userId: number) {
    const todo = await this.todoRepository.findOne({
      where: { id, user: { id: userId } },
    });
    if (!todo) throw new NotFoundException('Todo not found');
    return todo;
  }

  async update(id: number, userId: number, updateTodoDto: UpdateTodoDto) {
    const todo = await this.findOne(id, userId);

    if (updateTodoDto.title !== undefined) todo.title = updateTodoDto.title;
    if (updateTodoDto.isCompleted !== undefined)
      todo.isCompleted = updateTodoDto.isCompleted;
    if (updateTodoDto.dueDate !== undefined)
      todo.dueDate = updateTodoDto.dueDate;
    if (updateTodoDto.dueTime !== undefined)
      todo.dueTime = updateTodoDto.dueTime;

    return this.todoRepository.save(todo);
  }

  async remove(id: number, userId: number) {
    const todo = await this.findOne(id, userId);
    await this.todoRepository.remove(todo);
    return { success: true };
  }
}
