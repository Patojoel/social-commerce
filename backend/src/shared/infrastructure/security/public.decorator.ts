import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC = 'isPublic';

// Ouvre une route à tout le monde. Sans ce décorateur, une route est fermée.
// Il se pose sur une méthode : sur une classe, il ouvrirait aussi les routes ajoutées plus tard.
export const Public = (): MethodDecorator => SetMetadata(IS_PUBLIC, true);