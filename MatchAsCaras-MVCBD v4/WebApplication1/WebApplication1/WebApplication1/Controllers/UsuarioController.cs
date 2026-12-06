using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using WebApplication1.Data;
using WebApplication1.Models;

namespace WebApplication1.Controllers
{
    public class UsuarioController : Controller
    {
        private readonly AppDbContext _context;

        public UsuarioController(AppDbContext context)
        {
            _context = context;
        }

        // ==========================================
        // LOGIN
        // ==========================================

        // GET: /Usuario/Login
        public IActionResult Login() => View();

        // POST: /Usuario/Login
        [HttpPost]
        public async Task<IActionResult> Login(string email, string senha)
        {
            // Busca o usuário SÓ pelo email (a senha é verificada via hash abaixo)
            var usuario = _context.Usuarios.FirstOrDefault(u => u.email == email);

            if (usuario != null)
            {
                // Verifica a senha usando o PasswordHasher
                var hasher = new PasswordHasher<Usuario>();
                var resultado = hasher.VerifyHashedPassword(usuario, usuario.senha, senha);

                if (resultado == PasswordVerificationResult.Success ||
                    resultado == PasswordVerificationResult.SuccessRehashNeeded)
                {
                    // ===== CRIA O "CRACHÁ" (COOKIE) =====
                    var claims = new List<Claim>
                    {
                        new Claim("id_usuario", usuario.id_usuario.ToString()),
                        new Claim("email", usuario.email),
                        new Claim("tipoUsuario", usuario.tipoUsuario)
                    };

                    var identity = new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme);
                    var principal = new ClaimsPrincipal(identity);

                    await HttpContext.SignInAsync(
                        CookieAuthenticationDefaults.AuthenticationScheme,
                        principal);

                    // ===== REDIRECIONA PELO TIPO =====
                    if (usuario.tipoUsuario == "Candidato")
                        return RedirectToAction("Index", "Candidato");

                    if (usuario.tipoUsuario == "Empresa")
                        return RedirectToAction("Index", "Gerente");

                    return RedirectToAction("Index", "Home");
                }
            }

            ModelState.AddModelError("", "E-mail ou senha inválidos.");
            return View();
        }

        // ==========================================
        // CADASTRO DE CANDIDATO
        // ==========================================

        // GET: /Usuario/Cadastro
        public IActionResult Cadastro() => View();

        // POST: /Usuario/Cadastro
        [HttpPost]
        public async Task<IActionResult> Cadastro(Usuario novoUsuario)
        {
            if (ModelState.IsValid)
            {
                novoUsuario.tipoUsuario = "Candidato";
                novoUsuario.dataCriacao = DateTime.Now;

                // ===== HASH DA SENHA =====
                var hasher = new PasswordHasher<Usuario>();
                novoUsuario.senha = hasher.HashPassword(novoUsuario, novoUsuario.senha);

                _context.Usuarios.Add(novoUsuario);
                await _context.SaveChangesAsync();

                return RedirectToAction("Login");
            }
            return View(novoUsuario);
        }

        // ==========================================
        // CADASTRO DE EMPRESA
        // ==========================================

        // GET: /Usuario/CadastroEmpresa
        public IActionResult CadastroEmpresa() => View();

        // POST: /Usuario/CadastroEmpresa
        [HttpPost]
        public async Task<IActionResult> CadastroEmpresa(Usuario novoUsuario, Empresa novaEmpresa)
        {
            if (ModelState.IsValid)
            {
                novoUsuario.tipoUsuario = "Empresa";
                novoUsuario.dataCriacao = DateTime.Now;

                // ===== HASH DA SENHA =====
                var hasher = new PasswordHasher<Usuario>();
                novoUsuario.senha = hasher.HashPassword(novoUsuario, novoUsuario.senha);

                // Salva o usuário primeiro para gerar o ID
                _context.Usuarios.Add(novoUsuario);
                await _context.SaveChangesAsync();

                // Vincula o ID gerado à empresa
                novaEmpresa.id_usuario = novoUsuario.id_usuario;

                _context.Empresas.Add(novaEmpresa);
                await _context.SaveChangesAsync();

                return RedirectToAction("Login");
            }

            return View(novaEmpresa);
        }

        // ==========================================
        // LOGOUT
        // ==========================================

        // GET: /Usuario/Logout
        public async Task<IActionResult> Logout()
        {
            await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
            return RedirectToAction("Index", "Home");
        }
    }
}