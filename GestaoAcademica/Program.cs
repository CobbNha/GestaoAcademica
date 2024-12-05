namespace GestaoAcademica
{
    internal static class Program
    {
        /// <summary>
        ///  The main entry point for the application.
        /// </summary>
        [STAThread]
        static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);

            // Crie e inicie múltiplos forms
            Form1 form1 = new Form1();
            Registrar registrar = new Registrar();

            // Exiba os forms
            form1.Show();
            registrar.Show();

            // Inicie o loop principal de mensagens
            Application.Run(); // Não passe nenhum form aqui
        }
    }
}