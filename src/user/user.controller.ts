import { Body, Controller, Post } from '@nestjs/common';

@Controller('user')
export class UserController {
    @Post('/register')
    createUser(@Body() data:any){
        return 
    }
}
