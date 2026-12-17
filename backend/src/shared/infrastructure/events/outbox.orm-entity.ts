import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

// Une ligne = un événement à livrer. Elle est supprimée une fois l'événement livré.
@Entity('outbox')
export class OutboxOrmEntity {
  @PrimaryColumn({ type: 'uuid' })
  id!: string;

  @Column({ type: 'text' })
  type!: string;

  @Column({ type: 'jsonb' })
  payload!: object;

  @Column({ name: 'occurred_at', type: 'timestamptz' })
  occurredAt!: Date;

  @Column({ type: 'integer', default: 0 })
  attempts!: number;

  @Index('outbox_next_attempt_idx')
  @Column({ name: 'next_attempt_at', type: 'timestamptz', default: () => 'now()' })
  nextAttemptAt!: Date;
}