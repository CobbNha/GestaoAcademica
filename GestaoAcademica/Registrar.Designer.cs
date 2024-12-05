namespace GestaoAcademica
{
    partial class Registrar
    {
        /// <summary>
        /// Required designer variable.
        /// </summary>
        private System.ComponentModel.IContainer components = null;

        /// <summary>
        /// Clean up any resources being used.
        /// </summary>
        /// <param name="disposing">true if managed resources should be disposed; otherwise, false.</param>
        protected override void Dispose(bool disposing)
        {
            if (disposing && (components != null))
            {
                components.Dispose();
            }
            base.Dispose(disposing);
        }

        #region Windows Form Designer generated code

        /// <summary>
        /// Required method for Designer support - do not modify
        /// the contents of this method with the code editor.
        /// </summary>
        private void InitializeComponent()
        {
            textBox_Nome = new TextBox();
            label1 = new Label();
            label3 = new Label();
            label4 = new Label();
            label6 = new Label();
            label7 = new Label();
            textBox_Senha = new TextBox();
            textBox_Contacto = new TextBox();
            textBox_Email = new TextBox();
            comboBox_TipoDeUsuario = new ComboBox();
            dataGridView_Usuarios = new DataGridView();
            button_Adicionar = new Button();
            button_Actualizar = new Button();
            button_Consultar = new Button();
            button_Eliminar = new Button();
            panel1 = new Panel();
            panel2 = new Panel();
            panel3 = new Panel();
            panel4 = new Panel();
            ((System.ComponentModel.ISupportInitialize)dataGridView_Usuarios).BeginInit();
            panel1.SuspendLayout();
            panel2.SuspendLayout();
            panel3.SuspendLayout();
            panel4.SuspendLayout();
            SuspendLayout();
            // 
            // textBox_Nome
            // 
            textBox_Nome.Font = new Font("Segoe UI", 10F, FontStyle.Bold);
            textBox_Nome.Location = new Point(201, 79);
            textBox_Nome.Margin = new Padding(4, 3, 4, 3);
            textBox_Nome.Name = "textBox_Nome";
            textBox_Nome.Size = new Size(402, 30);
            textBox_Nome.TabIndex = 0;
            textBox_Nome.TextChanged += textBox_Nome_TextChanged;
            // 
            // label1
            // 
            label1.AutoSize = true;
            label1.Font = new Font("Segoe UI", 9F, FontStyle.Bold, GraphicsUnit.Point, 0);
            label1.Location = new Point(31, 89);
            label1.Margin = new Padding(4, 0, 4, 0);
            label1.Name = "label1";
            label1.Size = new Size(56, 20);
            label1.TabIndex = 1;
            label1.Text = " Nome";
            label1.Click += label1_Click;
            // 
            // label3
            // 
            label3.AutoSize = true;
            label3.Font = new Font("Segoe UI", 9F, FontStyle.Bold, GraphicsUnit.Point, 0);
            label3.Location = new Point(31, 182);
            label3.Margin = new Padding(4, 0, 4, 0);
            label3.Name = "label3";
            label3.Size = new Size(55, 20);
            label3.TabIndex = 3;
            label3.Text = " Senha";
            // 
            // label4
            // 
            label4.AutoSize = true;
            label4.Font = new Font("Segoe UI", 9F, FontStyle.Bold, GraphicsUnit.Point, 0);
            label4.Location = new Point(31, 280);
            label4.Margin = new Padding(4, 0, 4, 0);
            label4.Name = "label4";
            label4.Size = new Size(123, 20);
            label4.TabIndex = 4;
            label4.Text = "Tipo de Usuário ";
            // 
            // label6
            // 
            label6.AutoSize = true;
            label6.Font = new Font("Segoe UI", 9F, FontStyle.Bold, GraphicsUnit.Point, 0);
            label6.Location = new Point(31, 363);
            label6.Margin = new Padding(4, 0, 4, 0);
            label6.Name = "label6";
            label6.Size = new Size(76, 20);
            label6.TabIndex = 6;
            label6.Text = " Contacto";
            // 
            // label7
            // 
            label7.AutoSize = true;
            label7.Font = new Font("Segoe UI", 9F, FontStyle.Bold, GraphicsUnit.Point, 0);
            label7.Location = new Point(31, 451);
            label7.Margin = new Padding(4, 0, 4, 0);
            label7.Name = "label7";
            label7.Size = new Size(53, 20);
            label7.TabIndex = 7;
            label7.Text = "E-Mail";
            // 
            // textBox_Senha
            // 
            textBox_Senha.Font = new Font("Segoe UI", 10F, FontStyle.Bold);
            textBox_Senha.Location = new Point(201, 172);
            textBox_Senha.Margin = new Padding(4, 3, 4, 3);
            textBox_Senha.Name = "textBox_Senha";
            textBox_Senha.Size = new Size(402, 30);
            textBox_Senha.TabIndex = 9;
            textBox_Senha.TextChanged += textBox_Senha_TextChanged;
            // 
            // textBox_Contacto
            // 
            textBox_Contacto.Font = new Font("Segoe UI", 10F, FontStyle.Bold);
            textBox_Contacto.Location = new Point(201, 353);
            textBox_Contacto.Margin = new Padding(4, 3, 4, 3);
            textBox_Contacto.Name = "textBox_Contacto";
            textBox_Contacto.Size = new Size(402, 30);
            textBox_Contacto.TabIndex = 10;
            textBox_Contacto.TextChanged += textBox_Contacto_TextChanged;
            // 
            // textBox_Email
            // 
            textBox_Email.Font = new Font("Segoe UI", 10F, FontStyle.Bold);
            textBox_Email.Location = new Point(201, 441);
            textBox_Email.Margin = new Padding(4, 3, 4, 3);
            textBox_Email.Name = "textBox_Email";
            textBox_Email.Size = new Size(402, 30);
            textBox_Email.TabIndex = 11;
            textBox_Email.TextChanged += textBox_Email_TextChanged;
            // 
            // comboBox_TipoDeUsuario
            // 
            comboBox_TipoDeUsuario.FormattingEnabled = true;
            comboBox_TipoDeUsuario.Items.AddRange(new object[] { "Usuário", "Administrador" });
            comboBox_TipoDeUsuario.Location = new Point(201, 269);
            comboBox_TipoDeUsuario.Margin = new Padding(4, 3, 4, 3);
            comboBox_TipoDeUsuario.Name = "comboBox_TipoDeUsuario";
            comboBox_TipoDeUsuario.Size = new Size(402, 31);
            comboBox_TipoDeUsuario.TabIndex = 12;
            comboBox_TipoDeUsuario.SelectedIndexChanged += comboBox_TipoDeUsuario_SelectedIndexChanged;
            // 
            // dataGridView_Usuarios
            // 
            dataGridView_Usuarios.BackgroundColor = SystemColors.ButtonHighlight;
            dataGridView_Usuarios.ColumnHeadersHeightSizeMode = DataGridViewColumnHeadersHeightSizeMode.AutoSize;
            dataGridView_Usuarios.Location = new Point(22, 11);
            dataGridView_Usuarios.Name = "dataGridView_Usuarios";
            dataGridView_Usuarios.RowHeadersWidth = 51;
            dataGridView_Usuarios.Size = new Size(528, 580);
            dataGridView_Usuarios.TabIndex = 13;
            dataGridView_Usuarios.CellContentClick += dataGridView_Usuarios_CellContentClick;
            // 
            // button_Adicionar
            // 
            button_Adicionar.BackColor = Color.OrangeRed;
            button_Adicionar.Location = new Point(15, 13);
            button_Adicionar.Name = "button_Adicionar";
            button_Adicionar.Size = new Size(307, 42);
            button_Adicionar.TabIndex = 14;
            button_Adicionar.Text = "Adicionar";
            button_Adicionar.UseVisualStyleBackColor = false;
            button_Adicionar.Click += button1_Click;
            // 
            // button_Actualizar
            // 
            button_Actualizar.BackColor = Color.OrangeRed;
            button_Actualizar.Location = new Point(2, 11);
            button_Actualizar.Name = "button_Actualizar";
            button_Actualizar.Size = new Size(170, 42);
            button_Actualizar.TabIndex = 15;
            button_Actualizar.Text = "Actualizar";
            button_Actualizar.UseVisualStyleBackColor = false;
            button_Actualizar.Click += button_Actualizar_Click;
            // 
            // button_Consultar
            // 
            button_Consultar.BackColor = Color.DarkOrange;
            button_Consultar.Location = new Point(178, 11);
            button_Consultar.Name = "button_Consultar";
            button_Consultar.Size = new Size(170, 42);
            button_Consultar.TabIndex = 16;
            button_Consultar.Text = "Consultar";
            button_Consultar.UseVisualStyleBackColor = false;
            button_Consultar.Click += button_Consultar_Click;
            // 
            // button_Eliminar
            // 
            button_Eliminar.BackColor = Color.Red;
            button_Eliminar.Location = new Point(354, 11);
            button_Eliminar.Name = "button_Eliminar";
            button_Eliminar.Size = new Size(170, 42);
            button_Eliminar.TabIndex = 17;
            button_Eliminar.Text = " Excluir ";
            button_Eliminar.UseVisualStyleBackColor = false;
            button_Eliminar.Click += button_Eliminar_Click;
            // 
            // panel1
            // 
            panel1.BackColor = SystemColors.Highlight;
            panel1.Controls.Add(comboBox_TipoDeUsuario);
            panel1.Controls.Add(textBox_Email);
            panel1.Controls.Add(panel2);
            panel1.Controls.Add(textBox_Contacto);
            panel1.Controls.Add(textBox_Senha);
            panel1.Controls.Add(label7);
            panel1.Controls.Add(label6);
            panel1.Controls.Add(label4);
            panel1.Controls.Add(label3);
            panel1.Controls.Add(label1);
            panel1.Controls.Add(textBox_Nome);
            panel1.Location = new Point(19, 12);
            panel1.Name = "panel1";
            panel1.Size = new Size(603, 583);
            panel1.TabIndex = 18;
            panel1.Paint += panel1_Paint;
            // 
            // panel2
            // 
            panel2.BackColor = Color.DarkOrange;
            panel2.Controls.Add(button_Adicionar);
            panel2.Location = new Point(138, 511);
            panel2.Name = "panel2";
            panel2.Size = new Size(336, 72);
            panel2.TabIndex = 19;
            // 
            // panel3
            // 
            panel3.BackColor = SystemColors.Highlight;
            panel3.Controls.Add(button_Eliminar);
            panel3.Controls.Add(button_Consultar);
            panel3.Controls.Add(button_Actualizar);
            panel3.Location = new Point(643, 588);
            panel3.Name = "panel3";
            panel3.Size = new Size(528, 68);
            panel3.TabIndex = 20;
            // 
            // panel4
            // 
            panel4.BackColor = Color.DarkOrange;
            panel4.Controls.Add(dataGridView_Usuarios);
            panel4.Location = new Point(621, 1);
            panel4.Name = "panel4";
            panel4.Size = new Size(564, 600);
            panel4.TabIndex = 21;
            // 
            // Registrar
            // 
            AutoScaleDimensions = new SizeF(10F, 23F);
            AutoScaleMode = AutoScaleMode.Font;
            BackColor = SystemColors.HotTrack;
            ClientSize = new Size(1492, 737);
            Controls.Add(panel4);
            Controls.Add(panel3);
            Controls.Add(panel1);
            Font = new Font("Segoe UI", 10.2F, FontStyle.Bold, GraphicsUnit.Point, 0);
            Margin = new Padding(4, 3, 4, 3);
            Name = "Registrar";
            Text = "Registrar";
            Load += Registrar_Load;
            ((System.ComponentModel.ISupportInitialize)dataGridView_Usuarios).EndInit();
            panel1.ResumeLayout(false);
            panel1.PerformLayout();
            panel2.ResumeLayout(false);
            panel3.ResumeLayout(false);
            panel4.ResumeLayout(false);
            ResumeLayout(false);
        }

        #endregion

        private TextBox textBox_Nome;
        private Label label1;
        private Label label2;
        private Label label3;
        private Label label4;
        private Label label6;
        private Label label7;
        private TextBox textBox_Usuario;
        private TextBox textBox_Senha;
        private TextBox textBox_Contacto;
        private TextBox textBox_Email;
        private ComboBox comboBox_TipoDeUsuario;
        private DataGridView dataGridView_Usuarios;
        private Button button_Adicionar;
        private Button button_Actualizar;
        private Button button_Consultar;
        private Button button_Eliminar;
        private Panel panel1;
        private Panel panel2;
        private Panel panel3;
        private Panel panel4;
    }
}