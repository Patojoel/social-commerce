import { Module, StandardSchemaValidationPipe } from '@nestjs/common';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { DomainExceptionFilter } from './domain-exception.filter.js';
import { InvalidInputException } from './invalid-input.exception.js';

@Module({
  providers: [
    {
      provide: APP_PIPE,
      useFactory: () =>
        new StandardSchemaValidationPipe({
          exceptionFactory: (issues) => new InvalidInputException(issues),
        }),
    },
    { provide: APP_FILTER, useClass: DomainExceptionFilter },
  ],
})
export class HttpModule {}