import { Entity, Column, PrimaryGeneratedColumn, ManyToOne } from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('todos')
export class Todo {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ default: false })
  isCompleted: boolean;

  @Column({ type: 'date', nullable: true })
  dueDate: string;

  @Column({ type: 'time', nullable: true })
  dueTime: string;

  @ManyToOne(() => User, { eager: true, onDelete: 'CASCADE' })
  user: User;
}
