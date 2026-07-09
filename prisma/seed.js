import { prisma } from "../db.js";
import bycrypt from "bcryptjs";

async function main(){
    const systemClient = await prisma.client.create({
        data: {
            name: "System Administration"
        }
    });
    const hashedPassword = await bycrypt.hash("supersecret@123", 10);

    const admin = await prisma.user.upsert({
        where: {email: "admin@system.com"},
        update: {},
        create: {
            name: "SysAdmin",
            email: "admin@system.com",
            password: hashedPassword,
            role: "admin",
            clientId: systemClient.id
        }
    })

    console.log("Admin user created successfully");
}

main()
.catch((e) => {
    console.error(e);
    process.exit(1);
})
.finally(async () => {
    await prisma.$disconnect();
})