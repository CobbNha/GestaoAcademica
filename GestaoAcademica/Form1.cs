using MySql.Data.MySqlClient;
using System.Data;
using System.Numerics;
using System.Net.Http;

namespace GestaoAcademica
{
    public partial class Form1 : Form
    {
        private Label label1;

        private void InitializeComponent()
        {
            System.ComponentModel.ComponentResourceManager resources = new System.ComponentModel.ComponentResourceManager(typeof(Form1));
            label1 = new Label();
            label2 = new Label();
            label3 = new Label();
            txtNome = new TextBox();
            txtIdade = new TextBox();
            txtContacto = new TextBox();
            label4 = new Label();
            label5 = new Label();
            cmbSexo = new ComboBox();
            cmbCurso = new ComboBox();
            label6 = new Label();
            dataGridView1 = new DataGridView();
            btnAdicionar = new Button();
            btnAtualizar = new Button();
            btnRemover = new Button();
            btnBuscar = new Button();
            txtAno = new TextBox();
            btnLimpar = new Button();
            panel1 = new Panel();
            panel2 = new Panel();
            panel3 = new Panel();
            panel4 = new Panel();
            panel5 = new Panel();
            pictureBox1 = new PictureBox();
            ((System.ComponentModel.ISupportInitialize)dataGridView1).BeginInit();
            panel1.SuspendLayout();
            panel2.SuspendLayout();
            panel3.SuspendLayout();
            panel4.SuspendLayout();
            panel5.SuspendLayout();
            ((System.ComponentModel.ISupportInitialize)pictureBox1).BeginInit();
            SuspendLayout();
            // 
            // label1
            // 
            label1.AutoSize = true;
            label1.Font = new Font("Segoe UI", 10.8F, FontStyle.Bold, GraphicsUnit.Point, 162);
            label1.Location = new Point(-2, 21);
            label1.Name = "label1";
            label1.Size = new Size(180, 25);
            label1.TabIndex = 0;
            label1.Text = "Nome do Estudante";
            // 
            // label2
            // 
            label2.AutoSize = true;
            label2.Font = new Font("Segoe UI", 10.8F, FontStyle.Bold);
            label2.Location = new Point(-2, 68);
            label2.Name = "label2";
            label2.Size = new Size(65, 25);
            label2.TabIndex = 1;
            label2.Text = " Idade";
            // 
            // label3
            // 
            label3.AutoSize = true;
            label3.Font = new Font("Segoe UI", 10.8F, FontStyle.Bold);
            label3.Location = new Point(-2, 117);
            label3.Name = "label3";
            label3.Size = new Size(89, 25);
            label3.TabIndex = 2;
            label3.Text = "Contacto";
            // 
            // txtNome
            // 
            txtNome.Font = new Font("Segoe UI", 10.8F, FontStyle.Bold);
            txtNome.Location = new Point(188, 21);
            txtNome.Name = "txtNome";
            txtNome.Size = new Size(192, 31);
            txtNome.TabIndex = 3;
            // 
            // txtIdade
            // 
            txtIdade.Font = new Font("Segoe UI", 10.8F, FontStyle.Bold);
            txtIdade.Location = new Point(189, 68);
            txtIdade.Name = "txtIdade";
            txtIdade.Size = new Size(191, 31);
            txtIdade.TabIndex = 4;
            // 
            // txtContacto
            // 
            txtContacto.Font = new Font("Segoe UI", 10.8F, FontStyle.Bold);
            txtContacto.Location = new Point(189, 114);
            txtContacto.Name = "txtContacto";
            txtContacto.Size = new Size(192, 31);
            txtContacto.TabIndex = 5;
            // 
            // label4
            // 
            label4.AutoSize = true;
            label4.Font = new Font("Segoe UI", 10.8F, FontStyle.Bold);
            label4.Location = new Point(-2, 164);
            label4.Name = "label4";
            label4.Size = new Size(58, 25);
            label4.TabIndex = 6;
            label4.Text = "Sexo ";
            // 
            // label5
            // 
            label5.AutoSize = true;
            label5.Font = new Font("Segoe UI", 10.8F, FontStyle.Bold);
            label5.Location = new Point(-2, 220);
            label5.Name = "label5";
            label5.Size = new Size(60, 25);
            label5.TabIndex = 7;
            label5.Text = "Curso";
            // 
            // cmbSexo
            // 
            cmbSexo.Font = new Font("Segoe UI", 10.8F, FontStyle.Bold);
            cmbSexo.FormattingEnabled = true;
            cmbSexo.Items.AddRange(new object[] { "M", "F" });
            cmbSexo.Location = new Point(189, 164);
            cmbSexo.Name = "cmbSexo";
            cmbSexo.Size = new Size(192, 33);
            cmbSexo.TabIndex = 8;
            // 
            // cmbCurso
            // 
            cmbCurso.Font = new Font("Segoe UI", 10.8F, FontStyle.Bold);
            cmbCurso.FormattingEnabled = true;
            cmbCurso.Items.AddRange(new object[] { "Engenharia Informatica", "Recursos Humanos", "Contabilidade e Auditoria", "Engenharia Civil", "Direito", "Gestao de Empresas", "Medicina Geral", "Psicologia" });
            cmbCurso.Location = new Point(188, 220);
            cmbCurso.Name = "cmbCurso";
            cmbCurso.Size = new Size(192, 33);
            cmbCurso.TabIndex = 9;
            cmbCurso.SelectedIndexChanged += cmbCurso_SelectedIndexChanged;
            // 
            // label6
            // 
            label6.AutoSize = true;
            label6.Font = new Font("Segoe UI", 10.8F, FontStyle.Bold);
            label6.Location = new Point(-2, 276);
            label6.Name = "label6";
            label6.Size = new Size(47, 25);
            label6.TabIndex = 10;
            label6.Text = "Ano";
            // 
            // dataGridView1
            // 
            dataGridView1.BackgroundColor = Color.White;
            dataGridView1.ColumnHeadersHeightSizeMode = DataGridViewColumnHeadersHeightSizeMode.AutoSize;
            dataGridView1.Location = new Point(12, 4);
            dataGridView1.Name = "dataGridView1";
            dataGridView1.RowHeadersWidth = 51;
            dataGridView1.Size = new Size(741, 424);
            dataGridView1.TabIndex = 12;
            dataGridView1.CellContentClick += dataGridView1_CellContentClick;
            // 
            // btnAdicionar
            // 
            btnAdicionar.BackColor = Color.OrangeRed;
            btnAdicionar.Font = new Font("Segoe UI", 10.8F, FontStyle.Bold);
            btnAdicionar.Location = new Point(3, 3);
            btnAdicionar.Name = "btnAdicionar";
            btnAdicionar.Size = new Size(232, 43);
            btnAdicionar.TabIndex = 13;
            btnAdicionar.Text = "Adicionar";
            btnAdicionar.UseVisualStyleBackColor = false;
            btnAdicionar.Click += btnAdicionar_Click;
            // 
            // btnAtualizar
            // 
            btnAtualizar.BackColor = Color.OrangeRed;
            btnAtualizar.Font = new Font("Segoe UI", 10.8F, FontStyle.Bold);
            btnAtualizar.Location = new Point(292, 25);
            btnAtualizar.Name = "btnAtualizar";
            btnAtualizar.Size = new Size(126, 44);
            btnAtualizar.TabIndex = 14;
            btnAtualizar.Text = "Actualizar";
            btnAtualizar.UseVisualStyleBackColor = false;
            btnAtualizar.Click += btnAtualizar_Click;
            // 
            // btnRemover
            // 
            btnRemover.BackColor = Color.Red;
            btnRemover.Font = new Font("Segoe UI", 10.8F, FontStyle.Bold);
            btnRemover.Location = new Point(534, 25);
            btnRemover.Name = "btnRemover";
            btnRemover.Size = new Size(109, 44);
            btnRemover.TabIndex = 15;
            btnRemover.Text = "Remover";
            btnRemover.UseVisualStyleBackColor = false;
            btnRemover.Click += btnRemover_Click_1;
            // 
            // btnBuscar
            // 
            btnBuscar.BackColor = Color.OrangeRed;
            btnBuscar.Font = new Font("Segoe UI", 10.8F, FontStyle.Bold);
            btnBuscar.Location = new Point(44, 25);
            btnBuscar.Name = "btnBuscar";
            btnBuscar.Size = new Size(125, 44);
            btnBuscar.TabIndex = 16;
            btnBuscar.Text = "Buscar";
            btnBuscar.UseVisualStyleBackColor = false;
            btnBuscar.Click += btnBuscar_Click_1;
            // 
            // txtAno
            // 
            txtAno.Font = new Font("Segoe UI", 10.8F, FontStyle.Bold);
            txtAno.Location = new Point(188, 276);
            txtAno.Name = "txtAno";
            txtAno.Size = new Size(192, 31);
            txtAno.TabIndex = 17;
            txtAno.TextChanged += txtAno_TextChanged;
            // 
            // btnLimpar
            // 
            btnLimpar.BackColor = Color.Red;
            btnLimpar.Font = new Font("Segoe UI", 10.8F, FontStyle.Bold);
            btnLimpar.Location = new Point(256, 3);
            btnLimpar.Name = "btnLimpar";
            btnLimpar.Size = new Size(129, 43);
            btnLimpar.TabIndex = 18;
            btnLimpar.Text = "Limpar";
            btnLimpar.UseVisualStyleBackColor = false;
            btnLimpar.Click += btnLimpar_Click_1;
            // 
            // panel1
            // 
            panel1.BackColor = Color.Peru;
            panel1.Controls.Add(btnBuscar);
            panel1.Controls.Add(btnRemover);
            panel1.Controls.Add(btnAtualizar);
            panel1.Location = new Point(407, 448);
            panel1.Name = "panel1";
            panel1.Size = new Size(767, 165);
            panel1.TabIndex = 19;
            // 
            // panel2
            // 
            panel2.BackColor = Color.Peru;
            panel2.Controls.Add(txtAno);
            panel2.Controls.Add(label6);
            panel2.Controls.Add(cmbCurso);
            panel2.Controls.Add(cmbSexo);
            panel2.Controls.Add(label5);
            panel2.Controls.Add(label4);
            panel2.Controls.Add(txtContacto);
            panel2.Controls.Add(txtIdade);
            panel2.Controls.Add(txtNome);
            panel2.Controls.Add(label3);
            panel2.Controls.Add(label2);
            panel2.Controls.Add(label1);
            panel2.Location = new Point(8, 8);
            panel2.Name = "panel2";
            panel2.Size = new Size(401, 345);
            panel2.TabIndex = 20;
            // 
            // panel3
            // 
            panel3.BackColor = Color.Peru;
            panel3.Controls.Add(btnLimpar);
            panel3.Controls.Add(btnAdicionar);
            panel3.Location = new Point(8, 354);
            panel3.Name = "panel3";
            panel3.Size = new Size(401, 52);
            panel3.TabIndex = 21;
            // 
            // panel4
            // 
            panel4.BackColor = Color.Peru;
            panel4.Controls.Add(dataGridView1);
            panel4.Location = new Point(407, 8);
            panel4.Name = "panel4";
            panel4.Size = new Size(767, 441);
            panel4.TabIndex = 23;
            // 
            // panel5
            // 
            panel5.BackColor = Color.White;
            panel5.Controls.Add(pictureBox1);
            panel5.Controls.Add(panel4);
            panel5.Controls.Add(panel3);
            panel5.Controls.Add(panel2);
            panel5.Controls.Add(panel1);
            panel5.Location = new Point(-2, 0);
            panel5.Name = "panel5";
            panel5.Size = new Size(1181, 616);
            panel5.TabIndex = 24;
            // 
            // pictureBox1
            // 
            pictureBox1.Image = (Image)resources.GetObject("pictureBox1.Image");
            pictureBox1.Location = new Point(83, 406);
            pictureBox1.Name = "pictureBox1";
            pictureBox1.Size = new Size(228, 210);
            pictureBox1.TabIndex = 24;
            pictureBox1.TabStop = false;
            // 
            // Form1
            // 
            ClientSize = new Size(1176, 616);
            Controls.Add(panel5);
            Name = "Form1";
            Text = "t";
            ((System.ComponentModel.ISupportInitialize)dataGridView1).EndInit();
            panel1.ResumeLayout(false);
            panel2.ResumeLayout(false);
            panel2.PerformLayout();
            panel3.ResumeLayout(false);
            panel4.ResumeLayout(false);
            panel5.ResumeLayout(false);
            ((System.ComponentModel.ISupportInitialize)pictureBox1).EndInit();
            ResumeLayout(false);
        }

        private Label label2;
        private Label label3;
        private TextBox txtNome;
        private TextBox txtIdade;
        private TextBox txtContacto;
        private Label label4;
        private Label label5;
        private ComboBox cmbSexo;
        private ComboBox cmbCurso;
        private Label label6;
        private DataGridView dataGridView1;
        private Button btnAdicionar;
        private Button btnAtualizar;
        private Button btnRemover;
        private Button btnBuscar;

        private void txtAno_TextChanged(object sender, EventArgs e)
        {

        }

        private void dataGridView1_CellContentClick(object sender, DataGridViewCellEventArgs e)
        {

            if (e.RowIndex >= 0) // Verifica se a linha é válida
            {
                DataGridViewRow row = dataGridView1.Rows[e.RowIndex];
                txtNome.Text = row.Cells["nome"].Value.ToString();
                txtIdade.Text = row.Cells["idade"].Value.ToString();
                cmbSexo.SelectedItem = row.Cells["sexo"].Value.ToString();
                txtContacto.Text = row.Cells["contacto"].Value.ToString();
                cmbCurso.SelectedItem = row.Cells["curso"].Value.ToString();
                txtAno.Text = row.Cells["ano"].Value.ToString();
            }
        }

        private void btnLimpar_Click_1(object sender, EventArgs e)
        {
            // Limpa os campos de entrada do formulário
            LimparCampos();

            MessageBox.Show("Campos limpos!");
        }

        private void btnRemover_Click_1(object sender, EventArgs e)
        {

            // Verifica se há uma linha selecionada
            if (dataGridView1.SelectedRows.Count > 0)
            {
                try
                {
                    // Pega o ID da linha selecionada no DataGridView
                    string id = dataGridView1.SelectedRows[0].Cells["id"].Value.ToString();

                    // Exibe uma caixa de diálogo de confirmação
                    DialogResult dialogResult = MessageBox.Show("Tem certeza que deseja remover este estudante?", "Confirmação de Remoção", MessageBoxButtons.YesNo);

                    // Se o usuário confirmar a remoção
                    if (dialogResult == DialogResult.Yes)
                    {
                        // Abre a conexão com o banco de dados, se necessário
                        if (con.State == ConnectionState.Closed)
                        {
                            con.Open();
                        }

                        // Define a query de remoção
                        string query = "DELETE FROM estudantes WHERE id = @id";
                        MySqlCommand cmd = new MySqlCommand(query, con);
                        cmd.Parameters.AddWithValue("@id", id);

                        // Executa a query
                        cmd.ExecuteNonQuery();

                        // Fecha a conexão
                        con.Close();

                        // Recarrega os dados da tabela
                        LoadData();

                        // Limpa os campos do formulário
                        LimparCampos();

                        // Exibe mensagem de sucesso
                        MessageBox.Show("Estudante removido com sucesso!");
                    }
                }
                catch (Exception ex)
                {
                    // Exibe mensagem de erro
                    MessageBox.Show("Erro ao remover estudante: " + ex.Message);
                }
            }
            else
            {
                // Se nenhuma linha foi selecionada
                MessageBox.Show("Selecione um estudante para remover.");
            }
        }

        private void btnBuscar_Click_1(object sender, EventArgs e)
        {


            // Verifica se uma linha foi selecionada no DataGridView
            if (dataGridView1.SelectedRows.Count > 0)
            {
                try
                {
                    // Verifica se a conexão está fechada antes de tentar abrir
                    if (con.State == ConnectionState.Closed)
                    {
                        con.Open();
                    }

                    // Query para buscar os dados com base no ID selecionado
                    string query = "SELECT * FROM estudantes WHERE id = @id";
                    MySqlCommand cmd = new MySqlCommand(query, con);

                    // Adiciona o parâmetro ID com base na linha selecionada
                    string idSelecionado = dataGridView1.SelectedRows[0].Cells["id"].Value.ToString();
                    cmd.Parameters.AddWithValue("@id", idSelecionado);

                    // Executa a query e preenche o DataGridView com os resultados
                    MySqlDataAdapter da = new MySqlDataAdapter(cmd);
                    DataTable dt = new DataTable();
                    da.Fill(dt);

                    // Limpa a visualização atual do DataGridView e exibe os novos resultados
                    dataGridView1.DataSource = null; 
                    dataGridView1.DataSource = dt;

                    MessageBox.Show("Busca realizada com sucesso!");
                }
                catch (Exception ex)
                {
                    // Exibe mensagem de erro 
                    MessageBox.Show("Erro ao buscar dados: " + ex.Message);
                }
                finally
                {
                 
                    if (con.State == ConnectionState.Open)
                    {
                        con.Close();
                    }
                }
            }
            else
            {
                // Exibe uma mensagem de aviso 
                MessageBox.Show("Selecione um estudante para buscar.");
            }
        }

        private void cmbCurso_SelectedIndexChanged(object sender, EventArgs e)
        {

        }
    }
}
