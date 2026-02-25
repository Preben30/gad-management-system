import type { TransportOptions } from "nodemailer";
import nodemailer from "nodemailer";

const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, FROM_NAME, FROM_EMAIL } =
	process.env;

const defaultPorts = [Number(SMTP_PORT) || 587, 465];

async function createTransporter(): Promise<nodemailer.Transporter> {
	for (const port of defaultPorts) {
		const secure = port === 465;
		const transporter = nodemailer.createTransport({
			host: SMTP_HOST,
			port,
			secure,
			auth: { user: SMTP_USER, pass: SMTP_PASS },
		} as TransportOptions);

		try {
			await transporter.verify();
			console.log(
				`[nodemailer-util] SMTP verified on port ${port} (${secure ? "SSL" : "TLS"})`,
			);
			return transporter;
		} catch (err: unknown) {
			const errorMessage = err instanceof Error ? err.message : String(err);
			console.warn(
				`[nodemailer-util] Verification failed on port ${port}:`,
				errorMessage,
			);
		}
	}

	throw new Error(
		"[nodemailer-util] Could not verify SMTP on any port. Check network/firewall and credentials.",
	);
}

let transporterPromise: Promise<nodemailer.Transporter> | null = null;
function getTransporter() {
	if (!transporterPromise) transporterPromise = createTransporter();
	return transporterPromise;
}

export type SendMailOptions = {
	to: string | string[];
	subject: string;
	text?: string;
	html?: string;
	from?: string;
};

export async function sendMail(options: SendMailOptions): Promise<{
	success: boolean;
	messageId?: string;
	error?: string;
}> {
	const { to, subject, text, html, from } = options;

	const fromAddress =
		from ?? (FROM_NAME ? `${FROM_NAME} <${FROM_EMAIL}>` : FROM_EMAIL);

	if (!fromAddress) {
		return {
			success: false,
			error: "No FROM address configured. Set FROM_EMAIL in environment.",
		};
	}

	try {
		const transporter = await getTransporter();
		const info = await transporter.sendMail({
			from: fromAddress,
			to,
			subject,
			text: text ?? (html ? html.replace(/<[^>]+>/g, "") : ""),
			html,
		});

		return { success: true, messageId: info?.messageId || undefined };
	} catch (err: unknown) {
		const errorMessage = err instanceof Error ? err.message : String(err);
		if (errorMessage.includes("ETIMEDOUT")) {
			console.error(
				"[nodemailer-util] sendMail error: Network unreachable or SMTP server timeout",
			);
			return {
				success: false,
				error: "Network unreachable or SMTP server timeout",
			};
		}
		console.error("[nodemailer-util] sendMail error:", errorMessage);
		return { success: false, error: errorMessage };
	}
}

export async function userInviteMail(data: {
	email: string;
	firstName: string;
	lastName: string;
	password: string;
}): Promise<void> {
	await sendMail({
		to: data.email,
		subject: "🎉 Welcome to GAD Service! 🎉",
		html: `
		<div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
			<h2 style="color: #4CAF50;">Welcome, ${data.firstName} ${data.lastName}!</h2>
			<p>Thank you for joining <strong>GAD Service</strong>. We're excited to have you on board!</p>
			<p>Here are your login details:</p>
			<ul>
			<li><strong>Email:</strong> ${data.email}</li>
			<li><strong>Password:</strong> ${data.password}</li>
			</ul>
			<p>Please keep this information secure and do not share it with anyone.</p>
			<p>If you have any questions, feel free to reach out to our support team.</p>
			<p style="margin-top: 20px;">Best regards,<br>The GAD Service Team</p>
		</div>
		`,
	}).catch((err) => {
		console.error("Failed to send welcome email:", err);
	});
}

export default userInviteMail;
