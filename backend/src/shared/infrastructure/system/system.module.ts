import { Global, Module } from '@nestjs/common';
import { v7 } from 'uuid';
import { Clock } from '../../application/clock.js';
import { IdGenerator } from '../../application/id-generator.js';

const clock: Clock = { now: () => new Date() };
const idGenerator: IdGenerator = { next: () => v7() };

@Global()
@Module({
  providers: [
    { provide: Clock, useValue: clock },
    { provide: IdGenerator, useValue: idGenerator },
  ],
  exports: [Clock, IdGenerator],
})
export class SystemModule {}